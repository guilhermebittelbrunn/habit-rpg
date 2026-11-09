import { describe, expect, it } from "vitest";
import en from "@/i18n/en";
import ptBR from "@/i18n/pt-BR";

type Tree = { [key: string]: string | Tree };

function flatten(tree: Tree, prefix = ""): Map<string, string> {
  const entries = new Map<string, string>();
  for (const [key, value] of Object.entries(tree)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof value === "string") entries.set(path, value);
    else for (const [nested, text] of flatten(value, path)) entries.set(nested, text);
  }
  return entries;
}

function interpolations(text: string): string[] {
  return [...text.matchAll(/\{\{\s*(\w+)\s*\}\}/g)].map((match) => match[1] ?? "").sort();
}

describe("i18n parity", () => {
  const ptKeys = flatten(ptBR);
  const enKeys = flatten(en);

  it("pt-BR e en têm as mesmas chaves", () => {
    const missingInEn = [...ptKeys.keys()].filter((key) => !enKeys.has(key));
    const missingInPt = [...enKeys.keys()].filter((key) => !ptKeys.has(key));

    expect({ missingInEn, missingInPt }).toEqual({ missingInEn: [], missingInPt: [] });
  });

  it("pt-BR e en usam as mesmas interpolações em cada chave", () => {
    const mismatched = [...ptKeys].filter(
      ([key, text]) =>
        JSON.stringify(interpolations(text)) !== JSON.stringify(interpolations(enKeys.get(key) ?? "")),
    );

    expect(mismatched.map(([key]) => key)).toEqual([]);
  });

  it("nenhum texto fica vazio", () => {
    const empty = [...ptKeys, ...enKeys].filter(([, text]) => text.trim() === "").map(([key]) => key);

    expect(empty).toEqual([]);
  });
});
