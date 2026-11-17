import { describe, expect, it } from "vitest";
import {
  BACKUP_MIN_SCHEMA_VERSION,
  BACKUP_UPGRADES,
  type BackupUpgrade,
  backupFileName,
  CURRENT_SCHEMA_VERSION,
  parseBackup,
  serializeBackup,
  summarizeBackup,
  upgradeTables,
  validateTables,
} from "@/data/backup";
import { MIGRATIONS } from "@/data/migrations";
import {
  backupDocumentFixture,
  backupTablesFixture,
  backupTextWith,
  FIXTURE_EXPORTED_AT,
} from "./backupFixtures";

type Edit = Parameters<typeof backupTextWith>[0];

function refusal(text: string): string | undefined {
  try {
    parseBackup(text);
  } catch (error) {
    return (error as { code?: string }).code;
  }
  return undefined;
}

function refusalOf(change: Edit): string | undefined {
  return refusal(backupTextWith(change));
}

function firstRow(tables: Record<string, Record<string, unknown>[]>, table: string): Record<string, unknown> {
  const row = tables[table]?.[0];
  if (!row) throw new Error(`fixture without ${table}`);
  return row;
}

function editFirstWeekItem(
  tables: Record<string, Record<string, unknown>[]>,
  edit: (item: Record<string, unknown>) => void,
): void {
  const week = firstRow(tables, "plan_weeks");
  const items = JSON.parse(week.items as string) as Record<string, unknown>[];
  const [item] = items;
  if (!item) throw new Error("fixture week without items");
  edit(item);
  week.items = JSON.stringify(items);
}

function setAnchorTimes(tables: Record<string, Record<string, unknown>[]>, value: string): void {
  const row = tables.settings?.find((setting) => setting.key === "anchor_times");
  if (!row) throw new Error("fixture without anchor_times");
  row.value = value;
}

describe("parseBackup — arquivo que não é JSON", () => {
  it("arquivo truncado é recusado como corrompido", () => {
    const text = serializeBackup(backupDocumentFixture());

    expect(refusal(text.slice(0, 200))).toBe("BACKUP_NOT_JSON");
    expect(refusal("")).toBe("BACKUP_NOT_JSON");
  });
});

describe("parseBackup — envelope", () => {
  it("aceita o backup do app e devolve o mesmo documento", () => {
    const document = backupDocumentFixture();

    expect(parseBackup(serializeBackup(document))).toEqual(document);
  });

  it("formato diferente é recusado", () => {
    expect(refusal(JSON.stringify({ format: "other" }))).toBe("BACKUP_INVALID");
    expect(
      refusalOf((document) => {
        document.format = "other";
      }),
    ).toBe("BACKUP_INVALID");
  });

  it("JSON que não é objeto é recusado", () => {
    expect(refusal("[]")).toBe("BACKUP_INVALID");
    expect(refusal("42")).toBe("BACKUP_INVALID");
    expect(refusal("null")).toBe("BACKUP_INVALID");
  });

  it("chave de topo a mais ou a menos é recusada", () => {
    expect(
      refusalOf((document) => {
        document.extra = true;
      }),
    ).toBe("BACKUP_INVALID");
    expect(
      refusalOf((document) => {
        delete document.exportedAt;
      }),
    ).toBe("BACKUP_INVALID");
  });

  it("data de exportação inválida é recusada", () => {
    expect(
      refusalOf((document) => {
        document.exportedAt = "ontem";
      }),
    ).toBe("BACKUP_INVALID");
  });
});

describe("parseBackup — versão", () => {
  it("versão futura é recusada", () => {
    expect(
      refusalOf((document) => {
        document.schemaVersion = 99;
      }),
    ).toBe("BACKUP_FROM_NEWER_APP");
    expect(
      refusalOf((document) => {
        document.schemaVersion = CURRENT_SCHEMA_VERSION + 1;
      }),
    ).toBe("BACKUP_FROM_NEWER_APP");
  });

  it("versão abaixo da mínima é recusada", () => {
    expect(
      refusalOf((document) => {
        document.schemaVersion = BACKUP_MIN_SCHEMA_VERSION - 1;
      }),
    ).toBe("BACKUP_INVALID");
  });

  it("versão que não é inteiro é recusada", () => {
    for (const version of ["6", 6.5, null]) {
      expect(
        refusalOf((document) => {
          document.schemaVersion = version;
        }),
      ).toBe("BACKUP_INVALID");
    }
  });

  it("toda versão entre a mínima e a atual tem passo de subida", () => {
    expect(BACKUP_MIN_SCHEMA_VERSION).toBeLessThanOrEqual(CURRENT_SCHEMA_VERSION);
    for (let version = BACKUP_MIN_SCHEMA_VERSION; version < CURRENT_SCHEMA_VERSION; version += 1) {
      expect(BACKUP_UPGRADES[version], `step ${version} → ${version + 1}`).toBeTypeOf("function");
    }
  });

  it("a versão atual do backup é a da última migration", () => {
    expect(CURRENT_SCHEMA_VERSION).toBe(MIGRATIONS[MIGRATIONS.length - 1]?.version);
  });

  it("a subida roda em ordem", () => {
    const calls: number[] = [];
    const step =
      (version: number): BackupUpgrade =>
      (tables) => {
        calls.push(version);
        return { ...tables, trail: [...((tables.trail as number[]) ?? []), version] };
      };
    const upgrades = { 3: step(3), 4: step(4), 5: step(5) };

    expect(upgradeTables({}, 3, 6, upgrades)).toEqual({ trail: [3, 4, 5] });
    expect(calls).toEqual([3, 4, 5]);
    expect(upgradeTables({ kept: true }, 6, 6, upgrades)).toEqual({ kept: true });
  });

  it("a subida da versão 6 põe o compromisso sem assinatura em cada programa", () => {
    const upgrade = BACKUP_UPGRADES[6];
    if (!upgrade) throw new Error("missing step 6");

    expect(upgrade({ programs: [{ id: 1, streak_contract: 14 }], skips: [] })).toEqual({
      programs: [{ id: 1, streak_contract: 14, commitment_signed_at: null }],
      skips: [],
    });
  });

  it("a subida da versão 6 deixa para a validação o que não tem formato de tabela", () => {
    const upgrade = BACKUP_UPGRADES[6];
    if (!upgrade) throw new Error("missing step 6");

    expect(upgrade({ programs: "x" })).toEqual({ programs: "x" });
    expect(upgrade({ programs: [42] })).toEqual({ programs: [42] });
  });

  it("um arquivo da versão 6 importa como versão atual", () => {
    const text = backupTextWith((document) => {
      document.schemaVersion = 6;
      for (const program of document.tables.programs ?? []) delete program.commitment_signed_at;
      delete document.tables.quest_amounts;
    });

    const parsed = parseBackup(text);

    expect(parsed.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
    expect(parsed.tables.programs.map((program) => program.commitment_signed_at)).toEqual([null, null]);
  });

  it("a subida da versão 7 acrescenta a tabela de quantidades vazia", () => {
    const upgrade = BACKUP_UPGRADES[7];
    if (!upgrade) throw new Error("missing step 7");

    expect(upgrade({ skips: [], xp_ledger: [] })).toEqual({ skips: [], xp_ledger: [], quest_amounts: [] });
  });

  it("um arquivo da versão 7 importa como versão atual, sem quantidades", () => {
    const text = backupTextWith((document) => {
      document.schemaVersion = 7;
      delete document.tables.quest_amounts;
    });

    const parsed = parseBackup(text);

    expect(parsed.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
    expect(parsed.tables.quest_amounts).toEqual([]);
    expect(parsed.tables.completions).toEqual(backupTablesFixture().completions);
  });

  it("um arquivo da versão atual sem a tabela de quantidades é recusado", () => {
    expect(
      refusalOf((document) => {
        delete document.tables.quest_amounts;
      }),
    ).toBe("BACKUP_INVALID");
  });

  it("quantidade negativa ou que não é inteiro é recusada", () => {
    for (const amount of [-250, 12.5, "1250", null]) {
      expect(
        refusalOf((document) => {
          firstRow(document.tables, "quest_amounts").amount_milli = amount;
        }),
      ).toBe("BACKUP_INVALID");
    }
  });

  it("quantidade de programa que não está no arquivo é recusada", () => {
    expect(
      refusalOf((document) => {
        firstRow(document.tables, "quest_amounts").program_id = 99;
      }),
    ).toBe("BACKUP_INVALID");
  });

  it("assinatura do compromisso que não é instante é recusada", () => {
    expect(
      refusalOf((document) => {
        firstRow(document.tables, "programs").commitment_signed_at = "2026-11-09";
      }),
    ).toBe("BACKUP_INVALID");
  });

  it("a subida da versão 8 põe a fase vista em nulo em cada programa", () => {
    const upgrade = BACKUP_UPGRADES[8];
    if (!upgrade) throw new Error("missing step 8");

    expect(upgrade({ programs: [{ id: 1, streak_contract: 14 }], skips: [] })).toEqual({
      programs: [{ id: 1, streak_contract: 14, phase_shown: null }],
      skips: [],
    });
  });

  it("a subida da versão 8 deixa para a validação o que não tem formato de tabela", () => {
    const upgrade = BACKUP_UPGRADES[8];
    if (!upgrade) throw new Error("missing step 8");

    expect(upgrade({ programs: "x" })).toEqual({ programs: "x" });
    expect(upgrade({ programs: [42] })).toEqual({ programs: [42] });
  });

  it("um arquivo da versão 8 importa como versão atual, sem fase vista", () => {
    const text = backupTextWith((document) => {
      document.schemaVersion = 8;
      for (const program of document.tables.programs ?? []) delete program.phase_shown;
    });

    const parsed = parseBackup(text);

    expect(parsed.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
    expect(parsed.tables.programs.map((program) => program.phase_shown)).toEqual([null, null]);
    expect(parsed.tables.programs.map((program) => program.commitment_signed_at)).toEqual(
      backupTablesFixture().programs.map((program) => program.commitment_signed_at),
    );
  });

  it("fase vista fora da lista é recusada", () => {
    for (const phase of ["foundation", "BUILDING", 2]) {
      expect(
        refusalOf((document) => {
          firstRow(document.tables, "programs").phase_shown = phase;
        }),
      ).toBe("BACKUP_INVALID");
    }
  });

  it("a subida da versão 9 acrescenta a tabela de sessões vazia", () => {
    const upgrade = BACKUP_UPGRADES[9];
    if (!upgrade) throw new Error("missing step 9");

    expect(upgrade({ quest_amounts: [], xp_ledger: [] })).toEqual({
      quest_amounts: [],
      xp_ledger: [],
      quest_sessions: [],
    });
  });

  it("um arquivo da versão 9 importa como versão atual, sem sessões", () => {
    const text = backupTextWith((document) => {
      document.schemaVersion = 9;
      delete document.tables.quest_sessions;
    });

    const parsed = parseBackup(text);

    expect(parsed.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
    expect(parsed.tables.quest_sessions).toEqual([]);
    expect(parsed.tables.quest_amounts).toEqual(backupTablesFixture().quest_amounts);
  });

  it("um arquivo da versão atual sem a tabela de sessões é recusado", () => {
    expect(
      refusalOf((document) => {
        delete document.tables.quest_sessions;
      }),
    ).toBe("BACKUP_INVALID");
  });

  it("sessão com tempo e distância juntos é recusada", () => {
    expect(
      refusalOf((document) => {
        firstRow(document.tables, "quest_sessions").distance_m = 2000;
      }),
    ).toBe("BACKUP_INVALID");
  });

  it("sessão com tempo sem velocidade ou sem nenhum valor é recusada", () => {
    expect(
      refusalOf((document) => {
        firstRow(document.tables, "quest_sessions").speed_deci_kmh = null;
      }),
    ).toBe("BACKUP_INVALID");
    expect(
      refusalOf((document) => {
        const row = firstRow(document.tables, "quest_sessions");
        row.minutes = null;
        row.speed_deci_kmh = null;
      }),
    ).toBe("BACKUP_INVALID");
  });

  it("velocidade fora da faixa é recusada", () => {
    for (const speed of [9, 251, 45.5, "45"]) {
      expect(
        refusalOf((document) => {
          firstRow(document.tables, "quest_sessions").speed_deci_kmh = speed;
        }),
      ).toBe("BACKUP_INVALID");
    }
  });

  it("minutos e distância fora da faixa são recusados", () => {
    expect(
      refusalOf((document) => {
        firstRow(document.tables, "quest_sessions").minutes = 0;
      }),
    ).toBe("BACKUP_INVALID");
    expect(
      refusalOf((document) => {
        const row = document.tables.quest_sessions?.[1];
        if (!row) throw new Error("fixture without a distance session");
        row.distance_m = 50001;
      }),
    ).toBe("BACKUP_INVALID");
  });

  it("sessão de programa que não está no arquivo é recusada", () => {
    expect(
      refusalOf((document) => {
        firstRow(document.tables, "quest_sessions").program_id = 99;
      }),
    ).toBe("BACKUP_INVALID");
  });

  it("falta de um passo de subida recusa o arquivo", () => {
    expect(() => upgradeTables({}, 3, 6, { 3: (tables) => tables })).toThrow(
      expect.objectContaining({ code: "BACKUP_INVALID" }),
    );
  });
});

describe("parseBackup — tabelas", () => {
  const refusals: [string, Edit][] = [
    [
      "tabela a mais",
      (document) => {
        document.tables.extra = [];
      },
    ],
    [
      "tabela faltando",
      (document) => {
        delete document.tables.skips;
      },
    ],
    [
      "tabela que não é lista",
      (document) => {
        (document.tables as Record<string, unknown>).checkins = {};
      },
    ],
    [
      "linha que não é objeto",
      (document) => {
        (document.tables.completions as unknown[]).push("row");
      },
    ],
    [
      "coluna a mais",
      (document) => {
        firstRow(document.tables, "completions").note = "x";
      },
    ],
    [
      "coluna faltando",
      (document) => {
        delete firstRow(document.tables, "completions").minimal;
      },
    ],
    [
      "inteiro gravado como texto",
      (document) => {
        firstRow(document.tables, "programs").id = "1";
      },
    ],
    [
      "texto gravado como número",
      (document) => {
        firstRow(document.tables, "completions").date = 20261010;
      },
    ],
    [
      "nulo em coluna obrigatória",
      (document) => {
        firstRow(document.tables, "xp_ledger").amount = null;
      },
    ],
    [
      "booleano no lugar de 0 ou 1",
      (document) => {
        firstRow(document.tables, "completions").minimal = false;
      },
    ],
    [
      "inteiro com casa decimal",
      (document) => {
        firstRow(document.tables, "xp_ledger").amount = 12.5;
      },
    ],
    [
      "valor fora das listas do motor",
      (document) => {
        firstRow(document.tables, "profiles").focus = "wizard";
      },
    ],
    [
      "quest fora do catálogo",
      (document) => {
        firstRow(document.tables, "completions").quest_id = "fly";
      },
    ],
    [
      "nível de dose desconhecido",
      (document) => {
        firstRow(document.tables, "programs").dose_level = 9;
      },
    ],
    [
      "dia inválido",
      (document) => {
        firstRow(document.tables, "completions").date = "2026-02-30";
      },
    ],
    [
      "instante inválido",
      (document) => {
        firstRow(document.tables, "skips").created_at = "ontem";
      },
    ],
    [
      "JSON interno que não abre",
      (document) => {
        firstRow(document.tables, "answers").payload = "{";
      },
    ],
    [
      "meta sem kind",
      (document) => {
        firstRow(document.tables, "quests_state").goal = '{"start":1}';
      },
    ],
    [
      "semana com quest fora do catálogo",
      (document) => {
        firstRow(document.tables, "plan_weeks").items = '[{"questId":"fly"}]';
      },
    ],
    [
      "chave de ajuste desconhecida",
      (document) => {
        (document.tables.settings as unknown[]).push({
          key: "last_backup_at",
          value: FIXTURE_EXPORTED_AT,
          updated_at: FIXTURE_EXPORTED_AT,
        });
      },
    ],
    [
      "idioma que o app não tem",
      (document) => {
        const language = document.tables.settings?.find((row) => row.key === "language");
        if (language) language.value = "fr";
      },
    ],
    [
      "rascunho do questionário",
      (document) => {
        firstRow(document.tables, "answers").is_draft = 1;
      },
    ],
    [
      "id repetido",
      (document) => {
        const [first, second] = document.tables.completions ?? [];
        if (first && second) second.id = first.id;
      },
    ],
    [
      "dia de check-in repetido",
      (document) => {
        (document.tables.checkins as unknown[]).push({ ...firstRow(document.tables, "checkins") });
      },
    ],
    [
      "conclusão de um programa que não está no arquivo",
      (document) => {
        firstRow(document.tables, "completions").program_id = 999;
      },
    ],
    [
      "XP de uma conclusão que não está no arquivo",
      (document) => {
        firstRow(document.tables, "xp_ledger").completion_id = 999;
      },
    ],
    [
      "perfil de respostas que não estão no arquivo",
      (document) => {
        firstRow(document.tables, "profiles").answers_id = 2;
      },
    ],
    [
      "item de semana sem days",
      (document) => {
        editFirstWeekItem(document.tables, (item) => {
          delete item.days;
        });
      },
    ],
    [
      "item de semana com dia 7",
      (document) => {
        editFirstWeekItem(document.tables, (item) => {
          item.days = [7];
        });
      },
    ],
    [
      "item de semana com chave a mais",
      (document) => {
        editFirstWeekItem(document.tables, (item) => {
          item.note = "x";
        });
      },
    ],
    [
      "item de semana com frequência 8",
      (document) => {
        editFirstWeekItem(document.tables, (item) => {
          item.frequency = 8;
        });
      },
    ],
    [
      "item de semana com flexible fora de booleano",
      (document) => {
        editFirstWeekItem(document.tables, (item) => {
          item.flexible = 0;
        });
      },
    ],
    [
      "item de semana com meta em texto",
      (document) => {
        editFirstWeekItem(document.tables, (item) => {
          item.goal = "2";
        });
      },
    ],
    [
      "horário de âncora que o app não tem",
      (document) => {
        setAnchorTimes(document.tables, '{"brunch":"12:00"}');
      },
    ],
    [
      "horário de âncora fora do formato HH:mm",
      (document) => {
        setAnchorTimes(document.tables, '{"wake_up":"7h"}');
      },
    ],
    [
      "horários de âncora que não são objeto",
      (document) => {
        setAnchorTimes(document.tables, '["wake_up"]');
      },
    ],
  ];

  it.each(refusals)("%s é recusado como BACKUP_INVALID", (_name, change) => {
    expect(refusalOf(change)).toBe("BACKUP_INVALID");
  });

  it("aceita nulo nas colunas opcionais", () => {
    const text = backupTextWith((document) => {
      firstRow(document.tables, "xp_ledger").completion_id = null;
      firstRow(document.tables, "skips").reason = null;
      firstRow(document.tables, "programs").streak_contract = null;
    });

    expect(() => parseBackup(text)).not.toThrow();
  });

  it("aceita item de semana sem rampSteps, gravado antes da rampa de metas", () => {
    const text = backupTextWith((document) => {
      editFirstWeekItem(document.tables, (item) => {
        delete item.rampSteps;
      });
    });

    expect(() => parseBackup(text)).not.toThrow();
  });

  it("aceita horário de qualquer âncora do questionário", () => {
    const text = backupTextWith((document) => {
      setAnchorTimes(document.tables, '{"lunch":"12:00","bedtime":"23:45"}');
    });

    expect(() => parseBackup(text)).not.toThrow();
  });

  it("validateTables devolve as mesmas tabelas", () => {
    expect(validateTables(backupTablesFixture())).toEqual(backupTablesFixture());
  });
});

describe("summarizeBackup", () => {
  it("resumo de um backup com dois ciclos", () => {
    expect(summarizeBackup(backupTablesFixture())).toEqual({
      cycles: 2,
      current: { startDate: "2026-10-10", endDate: "2026-12-14" },
      completions: 3,
      lastCompletionOn: "2026-10-11",
      totalXp: 162,
    });
  });

  it("resumo sem programa", () => {
    const empty = { ...backupTablesFixture(), programs: [], completions: [], xp_ledger: [] };

    expect(summarizeBackup(empty)).toEqual({
      cycles: 0,
      current: null,
      completions: 0,
      lastCompletionOn: null,
      totalXp: 0,
    });
  });
});

describe("arquivo do backup", () => {
  it("o nome leva o dia e o sufixo do app", () => {
    expect(backupFileName("2026-11-10")).toBe("habit-rpg-2026-11-10.habitrpg.json");
  });

  it("o texto sai indentado e abre de volta no mesmo documento", () => {
    const document = backupDocumentFixture();
    const text = serializeBackup(document);

    expect(text.split("\n")[1]).toBe('  "format": "habit-rpg-backup",');
    expect(JSON.parse(text)).toEqual(document);
  });
});
