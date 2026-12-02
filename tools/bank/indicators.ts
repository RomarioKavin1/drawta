/** Every World Bank indicator looked at, kept or rejected, with the reason. LICENCES.md is written from this. */
export type Kept = {
  id: string;
  credit: string;
  topic: string;
  unit: string;
  why: string;
  evidence: string;
  /** Scale to thousands or millions. */
  count?: boolean;
  line?: { noun: string; to: number; only?: string[] };
  bar?: { noun: string; year: number };
};

export const metaUrl = (id: string): string => `https://api.worldbank.org/v2/sources/2/series/${id}/metadata?format=json`;

const FAO = {
  credit: 'FAO',
  why: 'World Bank label is CC BY 4.0; FAO publishes its statistical databases under CC BY 4.0 unless a dataset says otherwise',
  evidence: 'https://www.fao.org/contact-us/terms/db-terms-of-use/en/',
};
const UN = {
  credit: 'UN Population Division',
  why: 'World Bank label is CC BY 4.0; UN World Population Prospects 2024 reports are CC BY 3.0 IGO (seen in search excerpts; the data download page itself could not be read)',
  evidence: 'https://population.un.org/WPP/Publications/Files/WPP2024_Methodology.pdf',
};
const ILO = {
  credit: 'ILO modelled estimates',
  why: 'World Bank label is CC BY 4.0; ILO databases published since 3 May 2023 are CC BY 4.0',
  evidence: 'https://www.ilo.org/rights-and-permissions',
};
const NATIONAL = {
  credit: 'National accounts',
  why: 'World Bank label is CC BY 4.0; compiled by the World Bank from official national statistics',
  evidence: 'https://datacatalog.worldbank.org/search/dataset/0037712/World-Development-Indicators',
};
const OECD = {
  ...NATIONAL,
  why: 'World Bank label is CC BY 4.0; compiled from national statistics and OECD national accounts (OECD default licence is CC BY 4.0 from July 2024; its terms page blocked direct reading, so this rests on search excerpts)',
  evidence: 'https://www.oecd.org/en/about/oecd-open-by-default-policy.html',
};
const EDGAR = {
  credit: 'EDGAR (European Commission JRC)',
  why: 'World Bank label is CC BY 4.0; EDGAR methane is EU material under CC BY 4.0 (only its CO2 uses IEA data)',
  evidence: 'https://edgar.jrc.ec.europa.eu/dataset_ghg2024',
};
/** Countries whose migration swings are not mainly about conflict. */
const MIGRATION =
  'NOR ESP IRL CAN AUS NZL SGP ISL CHE PRT ITA GBR USA JPN KOR NLD DNK FIN ARG CHL URY CRI PAN MUS BWA LUX AUT BEL MEX'.split(' ');
const part = (id: string, base: typeof FAO, topic: string): Kept => ({ ...base, id, topic, unit: '' });

export const KEPT: readonly Kept[] = [
  { ...OECD, id: 'NY.GDP.MKTP.KD.ZG', topic: 'economy', unit: '% per year', line: { noun: 'economic growth', to: 2024 } },
  { ...OECD, id: 'NV.AGR.TOTL.KD.ZG', topic: 'farming', unit: '% per year', line: { noun: 'growth in farm output', to: 2023 } },
  { ...NATIONAL, id: 'NV.IND.TOTL.KD.ZG', topic: 'economy', unit: '% per year', line: { noun: 'growth in industry', to: 2023 } },
  { ...NATIONAL, id: 'NE.EXP.GNFS.ZS', topic: 'trade', unit: '% of GDP', line: { noun: 'exports as a share of the economy', to: 2023 }, bar: { noun: 'exports', year: 2022 } },
  { ...NATIONAL, id: 'NE.IMP.GNFS.ZS', topic: 'trade', unit: '% of GDP', line: { noun: 'imports as a share of the economy', to: 2023 } },
  { ...FAO, id: 'AG.YLD.CREL.KG', topic: 'farming', unit: 'kg per hectare', line: { noun: 'grain harvest per hectare', to: 2022 }, bar: { noun: 'grain per hectare', year: 2022 } },
  { ...FAO, id: 'AG.PRD.CREL.MT', topic: 'farming', unit: 'tonnes', count: true, line: { noun: 'grain harvest', to: 2022 }, bar: { noun: 'grain harvest', year: 2022 } },
  { ...FAO, id: 'ER.FSH.CAPT.MT', topic: 'fishing', unit: 'tonnes', count: true, line: { noun: 'wild fish catch', to: 2022 }, bar: { noun: 'wild fish catch', year: 2021 } },
  { ...FAO, id: 'ER.FSH.AQUA.MT', topic: 'fishing', unit: 'tonnes', count: true, bar: { noun: 'farmed fish and seaweed', year: 2021 } },
  { ...FAO, id: 'AG.CON.FERT.ZS', topic: 'farming', unit: 'kg per hectare of cropland', line: { noun: 'fertiliser use', to: 2021 }, bar: { noun: 'fertiliser use', year: 2021 } },
  { ...FAO, id: 'AG.LND.FRST.ZS', topic: 'land', unit: '% of land area', bar: { noun: 'land covered by forest', year: 2021 } },
  { ...FAO, id: 'AG.LND.ARBL.ZS', topic: 'land', unit: '% of land area', bar: { noun: 'land used for crops', year: 2021 } },
  { ...FAO, id: 'AG.LND.CROP.ZS', topic: 'land', unit: '% of land area', bar: { noun: 'orchards and vines', year: 2021 } },
  { ...FAO, id: 'AG.LND.AGRI.ZS', topic: 'land', unit: '% of land area' },
  { ...FAO, id: 'AG.LND.PRCP.MM', topic: 'weather', unit: 'mm per year', bar: { noun: 'average rain and snow', year: 2020 } },
  { ...FAO, id: 'EN.POP.DNST', topic: 'population', unit: 'people per sq km', bar: { noun: 'people per square km', year: 2021 } },
  { ...UN, id: 'SM.POP.NETM', topic: 'population', unit: 'people', count: true, line: { noun: 'net migration', to: 2023, only: MIGRATION } },
  { ...UN, id: 'SP.POP.TOTL', topic: 'population', unit: 'people', count: true, bar: { noun: 'population', year: 2023 } },
  { ...UN, id: 'SP.POP.GROW', topic: 'population', unit: '% per year', line: { noun: 'population growth', to: 2023, only: MIGRATION } },
  { ...ILO, id: 'SL.AGR.EMPL.ZS', topic: 'farming', unit: '% of jobs', bar: { noun: 'jobs in farming', year: 2023 } },
  { ...UN, id: 'SP.POP.65UP.TO.ZS', topic: 'population', unit: '% of people', bar: { noun: 'people aged 65 and over', year: 2023 } },
  ...['SP.POP.0014.TO.ZS', 'SP.POP.1519.FE.5Y', 'SP.POP.1519.MA.5Y', 'SP.POP.2024.FE.5Y', 'SP.POP.2024.MA.5Y', 'SP.POP.TOTL.FE.IN', 'SP.POP.TOTL.MA.IN'].map((id) => part(id, UN, 'population')),
  part('NV.AGR.TOTL.ZS', OECD, 'economy'),
  ...['NV.IND.TOTL.ZS', 'NV.IND.MANF.ZS', 'NV.SRV.TOTL.ZS'].map((id) => part(id, NATIONAL, 'economy')),
  ...['AG', 'WA', 'FE', 'BU', 'IC', 'TR', 'PI', 'IP'].map((s) => part(`EN.GHG.CH4.${s}.MT.CE.AR5`, EDGAR, 'emissions')),
];

export type Rejected = { id: string; why: string; evidence: string };
const no = (ids: string, why: string, evidence = ''): Rejected[] => ids.split(' ').map((id) => ({ id, why, evidence }));

export const REJECTED: readonly Rejected[] = [
  ...no('EG.ELC.HYRO.ZS', 'Electricity mix is sourced from the IEA. The World Bank label says CC BY 4.0, but the upstream terms could not be shown to agree. Stands for all the electricity-mix indicators'),
  ...no('EN.GHG.CO2.TR.MT.CE.AR5', 'EDGAR CO2 is built on IEA data under CC BY-NC-ND 4.0, whatever the World Bank label says', 'https://edgar.jrc.ec.europa.eu/dataset_ghg2024'),
  ...no('TX.VAL.FOOD.ZS.UN TX.VAL.AGRI.ZS.UN TX.VAL.FUEL.ZS.UN TX.VAL.MMTL.ZS.UN TX.VAL.MANF.ZS.UN TM.VAL.FOOD.ZS.UN TM.VAL.AGRI.ZS.UN TM.VAL.FUEL.ZS.UN TM.VAL.MMTL.ZS.UN TM.VAL.MANF.ZS.UN TX.VAL.TECH.MF.ZS', 'UN Comtrade forbids redistribution without written permission', 'https://comtrade.un.org/LicenseAgreement'),
  ...no('FP.CPI.TOTL.ZG FR.INR.RINR FI.RES.TOTL.CD BN.CAB.XOKA.GD.ZS GC.TAX.GSRV.RV.ZS BX.KLT.DINV.WD.GD.ZS BX.TRF.PWKR.DT.GD.ZS BX.GSR.TRAN.ZS TX.VAL.TRAN.ZS.WT TX.VAL.TRVL.ZS.WT', 'Sourced from the IMF; its upstream terms were not verified'),
  ...no('IT.CEL.SETS.P2 IT.NET.USER.ZS IT.MLT.MAIN.P2', 'Sourced from the ITU; its upstream terms were not verified'),
  ...no('ST.INT.ARVL', 'Sourced from UN Tourism; its upstream terms were not verified, and the series ends in 2020'),
  ...no('IS.AIR.PSGR', 'Sourced from ICAO; its upstream terms were not verified'),
  ...no('IS.RRS.TOTL.KM', 'Sourced from the UIC; its upstream terms were not verified'),
  ...no('IP.PAT.RESD', 'Sourced from WIPO; its upstream terms were not verified'),
  ...no('SE.XPD.TOTL.GD.ZS SE.PRM.ENRL.TC.ZS GB.XPD.RSDV.GD.ZS', 'Sourced from UNESCO UIS; its upstream terms were not verified'),
  ...no('IP.JRN.ARTC.SC', 'Sourced from the NSF; its upstream terms were not verified'),
  ...no('NY.GDP.TOTL.RT.ZS ER.H2O.FWAG.ZS SP.DYN.TFRT.IN SP.POP.1564.TO.ZS SP.POP.80UP.FE.5Y SP.POP.80UP.MA.5Y SL.UEM.TOTL.ZS SP.RUR.TOTL.ZS AG.PRD.LVSK.XD AG.PRD.CROP.XD NE.GDI.TOTL.ZS', 'World Bank label is CC BY 4.0; left out because it was not needed or is too smooth for a good chart'),
];
