const ptBR = {
  common: {
    appName: "Habit RPG",
    loading: "Carregando…",
    retry: "Tentar de novo",
    back: "Voltar",
  },
  tabs: {
    today: "Hoje",
    insight: "Insight",
    profile: "Perfil",
  },
  today: {
    title: "Hoje",
    empty: "Suas quests do dia aparecem aqui depois do questionário.",
  },
  insight: {
    title: "Insight",
    empty: "Seus pilares e atributos aparecem aqui quando o programa começar.",
  },
  profile: {
    title: "Perfil",
    empty: "Seu nível e seus hábitos formados aparecem aqui.",
    openSettings: "Ajustes",
  },
  settings: {
    title: "Ajustes",
    language: {
      label: "Idioma",
      hint: "Muda todos os textos do app.",
      options: {
        ptBR: "Português (Brasil)",
        en: "English",
      },
      a11ySelect: "Mudar o idioma para {{language}}",
    },
  },
  errors: {
    DB_OPEN_FAILED: "Não foi possível abrir os dados do app.",
    DB_MIGRATION_FAILED: "Não foi possível atualizar os dados do app.",
    DB_WRITE_FAILED: "Não foi possível salvar. Tente de novo.",
    UNKNOWN: "Algo deu errado.",
  },
};

export type Dictionary = typeof ptBR;

export default ptBR;
