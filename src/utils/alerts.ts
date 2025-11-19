export type VitalSigns = {
  ta: string; // "120/80" o solo número si tomas sistólica y diastólica por separado
  fc: number;
  fr: number;
  tb: number;
  tax: number;
  peso: number;
  talla: number;
  imc?: number;
};

export type Alert = {
  tipo: string;
  descripcion: string;
};

// Helper para separar TA en sistólica y diastólica
function parseTA(ta: string): { sistolica: number; diastolica: number } {
  const [sist, diast] = ta.split("/").map(Number);
  return { sistolica: sist || 0, diastolica: diast || 0 };
}

export function evaluarSignosVitales(signos: VitalSigns): Alert[] {
  const { sistolica, diastolica } = parseTA(signos.ta);
  const imc = signos.imc ?? signos.peso / signos.talla ** 2;

  const rules: { check: () => boolean; alert: () => Alert }[] = [
    // --- Tensión arterial ---
    {
      check: () => sistolica >= 180 || diastolica >= 120,
      alert: () => ({
        tipo: "Crisis hipertensiva",
        descripcion: "Urgencia médica: riesgo vital.",
      }),
    },
    {
      check: () => sistolica >= 140 || diastolica >= 90,
      alert: () => ({
        tipo: "Hipertensión",
        descripcion: "Presión arterial elevada; riesgo cardiovascular.",
      }),
    },
    {
      check: () => sistolica < 90 || diastolica < 60,
      alert: () => ({
        tipo: "Hipotensión",
        descripcion: "Presión baja; riesgo de mareo o shock.",
      }),
    },

    // --- Frecuencia cardíaca ---
    {
      check: () => signos.fc > 100,
      alert: () => ({
        tipo: "Taquicardia",
        descripcion: "Frecuencia cardíaca elevada; posible fiebre o arritmia.",
      }),
    },
    {
      check: () => signos.fc < 60,
      alert: () => ({
        tipo: "Bradicardia",
        descripcion: "Frecuencia cardíaca baja; posible bloqueo cardiaco.",
      }),
    },

    // --- Frecuencia respiratoria ---
    {
      check: () => signos.fr > 20,
      alert: () => ({
        tipo: "Taquipnea",
        descripcion:
          "Frecuencia respiratoria elevada; posible insuficiencia respiratoria.",
      }),
    },
    {
      check: () => signos.fr < 12,
      alert: () => ({
        tipo: "Bradipnea",
        descripcion:
          "Frecuencia respiratoria baja; posible depresión respiratoria.",
      }),
    },

    // --- Temperatura ---
    {
      check: () => signos.tb >= 40 || signos.tax >= 40,
      alert: () => ({
        tipo: "Hipertermia",
        descripcion: "Fiebre muy alta; posible golpe de calor.",
      }),
    },
    {
      check: () =>
        (signos.tb >= 38 && signos.tb < 40) ||
        (signos.tax >= 38 && signos.tax < 40),
      alert: () => ({
        tipo: "Fiebre",
        descripcion: "Temperatura elevada; indica infección.",
      }),
    },
    {
      check: () => signos.tb < 35 || signos.tax < 35,
      alert: () => ({
        tipo: "Hipotermia",
        descripcion: "Temperatura baja; riesgo vital.",
      }),
    },

    // --- IMC ---
    {
      check: () => imc < 18.5,
      alert: () => ({
        tipo: "Bajo peso",
        descripcion: `IMC=${imc.toFixed(1)}; riesgo de desnutrición.`,
      }),
    },
    {
      check: () => imc >= 25 && imc < 30,
      alert: () => ({
        tipo: "Sobrepeso",
        descripcion: `IMC=${imc.toFixed(1)}; riesgo metabólico moderado.`,
      }),
    },
    {
      check: () => imc >= 30 && imc < 40,
      alert: () => ({
        tipo: "Obesidad",
        descripcion: `IMC=${imc.toFixed(1)}; riesgo cardiovascular alto.`,
      }),
    },
    {
      check: () => imc >= 40,
      alert: () => ({
        tipo: "Obesidad severa",
        descripcion: `IMC=${imc.toFixed(1)}; riesgo vital aumentado.`,
      }),
    },
  ];

  const alertas = rules.filter((r) => r.check()).map((r) => r.alert());
  return alertas.length > 0
    ? alertas
    : [
        {
          tipo: "Normal",
          descripcion: "Signos vitales dentro de rangos esperados.",
        },
      ];
}
