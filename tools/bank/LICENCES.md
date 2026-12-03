# Chart bank: licences and freezing

Written by `npm run bank`. Edit `tools/bank/indicators.ts` or `licences.ts`, not this file.

## Freeze the bank before the first public post

The charts for a day depend on the order and length of `src/server/bank/*.json`. Adding, removing or
renaming any chart changes which charts past days show, so the bank must be frozen before the first public
post. Output is sorted by id and the generator is seeded, so the same cache always gives the same files.

## Rule for World Bank indicators

The indicator metadata must say `License_Type: CC BY-4.0` (the build stops if it does not), and the
organisation the World Bank got the data from must not be known to restrict reuse. The label alone is not
enough: EDGAR CO2 is labelled CC BY-4.0 but its maker says it is CC BY-NC-ND 4.0.

Dataset licence: https://datacatalog.worldbank.org/search/dataset/0037712/World-Development-Indicators (CC BY 4.0).
Open question: the general World Bank site terms (https://www.worldbank.org/en/about/legal/terms-of-use-for-datasets)
limit API use to non-commercial, while saying datasets carry their own terms.

## Kept World Bank indicators

| Indicator | Source named in the metadata | Why | Evidence |
| --- | --- | --- | --- |
| NV.IND.TOTL.KD.ZG | Country official statistics, National Statistical Offices (NSOs); National Accounts data files, Central Banks; Staff estimates, World Bank ( | World Bank label is CC BY 4.0; compiled by the World Bank from official national statistics | https://api.worldbank.org/v2/sources/2/series/NV.IND.TOTL.KD.ZG/metadata?format=json and https://datacatalog.worldbank.org/search/dataset/0037712/World-Development-Indicators |
| NE.EXP.GNFS.ZS | Country official statistics, National Statistical Offices (NSOs); National Accounts data files, Central Banks; Staff estimates, World Bank ( | World Bank label is CC BY 4.0; compiled by the World Bank from official national statistics | https://api.worldbank.org/v2/sources/2/series/NE.EXP.GNFS.ZS/metadata?format=json and https://datacatalog.worldbank.org/search/dataset/0037712/World-Development-Indicators |
| NE.IMP.GNFS.ZS | Country official statistics, National Statistical Offices (NSOs); National Accounts data files, Central Banks; Staff estimates, World Bank ( | World Bank label is CC BY 4.0; compiled by the World Bank from official national statistics | https://api.worldbank.org/v2/sources/2/series/NE.IMP.GNFS.ZS/metadata?format=json and https://datacatalog.worldbank.org/search/dataset/0037712/World-Development-Indicators |
| AG.YLD.CREL.KG | FAO electronic files and web site, Food and Agriculture Organization of the United Nations (FAO), uri: https://www.fao.org/faostat/en/#data/ | World Bank label is CC BY 4.0; FAO publishes its statistical databases under CC BY 4.0 unless a dataset says otherwise | https://api.worldbank.org/v2/sources/2/series/AG.YLD.CREL.KG/metadata?format=json and https://www.fao.org/contact-us/terms/db-terms-of-use/en/ |
| AG.PRD.CREL.MT | FAO electronic files and web site, Food and Agriculture Organization of the United Nations (FAO), uri: https://www.fao.org/faostat/en/#data/ | World Bank label is CC BY 4.0; FAO publishes its statistical databases under CC BY 4.0 unless a dataset says otherwise | https://api.worldbank.org/v2/sources/2/series/AG.PRD.CREL.MT/metadata?format=json and https://www.fao.org/contact-us/terms/db-terms-of-use/en/ |
| ER.FSH.CAPT.MT | Food and Agriculture Organization., Food and Agriculture Organization of the United Nations (FAO), publisher: Food and Agriculture Organizat | World Bank label is CC BY 4.0; FAO publishes its statistical databases under CC BY 4.0 unless a dataset says otherwise | https://api.worldbank.org/v2/sources/2/series/ER.FSH.CAPT.MT/metadata?format=json and https://www.fao.org/contact-us/terms/db-terms-of-use/en/ |
| ER.FSH.AQUA.MT | Food and Agriculture Organization., Food and Agriculture Organization of the United Nations (FAO), publisher: Food and Agriculture Organizat | World Bank label is CC BY 4.0; FAO publishes its statistical databases under CC BY 4.0 unless a dataset says otherwise | https://api.worldbank.org/v2/sources/2/series/ER.FSH.AQUA.MT/metadata?format=json and https://www.fao.org/contact-us/terms/db-terms-of-use/en/ |
| AG.CON.FERT.ZS | FAO electronic files and web site, Food and Agriculture Organization of the United Nations (FAO), publisher: Food and Agriculture Organizati | World Bank label is CC BY 4.0; FAO publishes its statistical databases under CC BY 4.0 unless a dataset says otherwise | https://api.worldbank.org/v2/sources/2/series/AG.CON.FERT.ZS/metadata?format=json and https://www.fao.org/contact-us/terms/db-terms-of-use/en/ |
| AG.LND.FRST.ZS | FAOSTAT, Food and Agriculture Organization of the United Nations (FAO), uri: https://www.fao.org/faostat/en/#data/RL, publisher: Food and Ag | World Bank label is CC BY 4.0; FAO publishes its statistical databases under CC BY 4.0 unless a dataset says otherwise | https://api.worldbank.org/v2/sources/2/series/AG.LND.FRST.ZS/metadata?format=json and https://www.fao.org/contact-us/terms/db-terms-of-use/en/ |
| AG.LND.ARBL.ZS | FAO electronic files and website, Food and Agriculture Organization of the United Nations (FAO), publisher: Food and Agriculture Organizatio | World Bank label is CC BY 4.0; FAO publishes its statistical databases under CC BY 4.0 unless a dataset says otherwise | https://api.worldbank.org/v2/sources/2/series/AG.LND.ARBL.ZS/metadata?format=json and https://www.fao.org/contact-us/terms/db-terms-of-use/en/ |
| AG.LND.CROP.ZS | FAO electronic files and web site, Food and Agriculture Organization of the United Nations (FAO), publisher: Food and Agriculture Organizati | World Bank label is CC BY 4.0; FAO publishes its statistical databases under CC BY 4.0 unless a dataset says otherwise | https://api.worldbank.org/v2/sources/2/series/AG.LND.CROP.ZS/metadata?format=json and https://www.fao.org/contact-us/terms/db-terms-of-use/en/ |
| AG.LND.AGRI.ZS | FAO electronic files and web site, Food and Agriculture Organization of the United Nations (FAO), publisher: Food and Agriculture Organizati | World Bank label is CC BY 4.0; FAO publishes its statistical databases under CC BY 4.0 unless a dataset says otherwise | https://api.worldbank.org/v2/sources/2/series/AG.LND.AGRI.ZS/metadata?format=json and https://www.fao.org/contact-us/terms/db-terms-of-use/en/ |
| AG.LND.PRCP.MM | FAOSTAT, Food and Agriculture Organization of the United Nations (FAO), publisher: Food and Agriculture Organization of the United Nations ( | World Bank label is CC BY 4.0; FAO publishes its statistical databases under CC BY 4.0 unless a dataset says otherwise | https://api.worldbank.org/v2/sources/2/series/AG.LND.PRCP.MM/metadata?format=json and https://www.fao.org/contact-us/terms/db-terms-of-use/en/ |
| EN.POP.DNST | FAO population estimates, Food and Agriculture Organization of the United Nations (FAO), publisher: Food and Agriculture Organization of the | World Bank label is CC BY 4.0; FAO publishes its statistical databases under CC BY 4.0 unless a dataset says otherwise | https://api.worldbank.org/v2/sources/2/series/EN.POP.DNST/metadata?format=json and https://www.fao.org/contact-us/terms/db-terms-of-use/en/ |
| SM.POP.NETM | World Population Prospects, United Nations (UN), publisher: UN Population Division | World Bank label is CC BY 4.0; UN World Population Prospects 2024 reports are CC BY 3.0 IGO (seen in search excerpts; the data download page itself could not be read) | https://api.worldbank.org/v2/sources/2/series/SM.POP.NETM/metadata?format=json and https://population.un.org/WPP/Publications/Files/WPP2024_Methodology.pdf |
| SP.POP.TOTL | World Population Prospects, United Nations (UN), uri: https://population.un.org/wpp/, publisher: UN Population Division; Statistical databas | World Bank label is CC BY 4.0; UN World Population Prospects 2024 reports are CC BY 3.0 IGO (seen in search excerpts; the data download page itself could not be read) | https://api.worldbank.org/v2/sources/2/series/SP.POP.TOTL/metadata?format=json and https://population.un.org/WPP/Publications/Files/WPP2024_Methodology.pdf |
| SP.POP.GROW | World Population Prospects, United Nations (UN), note: Derived from total population, publisher: UN Population Division; Statistical databas | World Bank label is CC BY 4.0; UN World Population Prospects 2024 reports are CC BY 3.0 IGO (seen in search excerpts; the data download page itself could not be read) | https://api.worldbank.org/v2/sources/2/series/SP.POP.GROW/metadata?format=json and https://population.un.org/WPP/Publications/Files/WPP2024_Methodology.pdf |
| SL.AGR.EMPL.ZS | ILO Modelled Estimates database (ILOEST), International Labour Organization (ILO), uri: https://ilostat.ilo.org/data/bulk/, publisher: ILOST | World Bank label is CC BY 4.0; ILO databases published since 3 May 2023 are CC BY 4.0 | https://api.worldbank.org/v2/sources/2/series/SL.AGR.EMPL.ZS/metadata?format=json and https://www.ilo.org/rights-and-permissions |
| SP.POP.65UP.TO.ZS | World Population Prospects, United Nations (UN), publisher: UN Population Division | World Bank label is CC BY 4.0; UN World Population Prospects 2024 reports are CC BY 3.0 IGO (seen in search excerpts; the data download page itself could not be read) | https://api.worldbank.org/v2/sources/2/series/SP.POP.65UP.TO.ZS/metadata?format=json and https://population.un.org/WPP/Publications/Files/WPP2024_Methodology.pdf |
| SP.POP.0014.TO.ZS | United Nations Population Division. World Population Prospects., United Nations Population Division, uri: https://population.un.org/wpp/, pu | World Bank label is CC BY 4.0; UN World Population Prospects 2024 reports are CC BY 3.0 IGO (seen in search excerpts; the data download page itself could not be read) | https://api.worldbank.org/v2/sources/2/series/SP.POP.0014.TO.ZS/metadata?format=json and https://population.un.org/WPP/Publications/Files/WPP2024_Methodology.pdf |
| SP.POP.1519.FE.5Y | World Population Prospects, United Nations (UN), publisher: UN Population Division | World Bank label is CC BY 4.0; UN World Population Prospects 2024 reports are CC BY 3.0 IGO (seen in search excerpts; the data download page itself could not be read) | https://api.worldbank.org/v2/sources/2/series/SP.POP.1519.FE.5Y/metadata?format=json and https://population.un.org/WPP/Publications/Files/WPP2024_Methodology.pdf |
| SP.POP.1519.MA.5Y | World Population Prospects, United Nations (UN), publisher: UN Population Division | World Bank label is CC BY 4.0; UN World Population Prospects 2024 reports are CC BY 3.0 IGO (seen in search excerpts; the data download page itself could not be read) | https://api.worldbank.org/v2/sources/2/series/SP.POP.1519.MA.5Y/metadata?format=json and https://population.un.org/WPP/Publications/Files/WPP2024_Methodology.pdf |
| SP.POP.2024.FE.5Y | World Population Prospects, United Nations (UN), publisher: UN Population Division | World Bank label is CC BY 4.0; UN World Population Prospects 2024 reports are CC BY 3.0 IGO (seen in search excerpts; the data download page itself could not be read) | https://api.worldbank.org/v2/sources/2/series/SP.POP.2024.FE.5Y/metadata?format=json and https://population.un.org/WPP/Publications/Files/WPP2024_Methodology.pdf |
| SP.POP.2024.MA.5Y | World Population Prospects, United Nations (UN), publisher: UN Population Division | World Bank label is CC BY 4.0; UN World Population Prospects 2024 reports are CC BY 3.0 IGO (seen in search excerpts; the data download page itself could not be read) | https://api.worldbank.org/v2/sources/2/series/SP.POP.2024.MA.5Y/metadata?format=json and https://population.un.org/WPP/Publications/Files/WPP2024_Methodology.pdf |
| SP.POP.TOTL.FE.IN | World Population Prospects, United Nations (UN), publisher: UN Population Division; Staff estimates, World Bank (WB) | World Bank label is CC BY 4.0; UN World Population Prospects 2024 reports are CC BY 3.0 IGO (seen in search excerpts; the data download page itself could not be read) | https://api.worldbank.org/v2/sources/2/series/SP.POP.TOTL.FE.IN/metadata?format=json and https://population.un.org/WPP/Publications/Files/WPP2024_Methodology.pdf |
| SP.POP.TOTL.MA.IN | World Population Prospects, United Nations (UN), publisher: UN Population Division; Staff estimates, World Bank (WB) | World Bank label is CC BY 4.0; UN World Population Prospects 2024 reports are CC BY 3.0 IGO (seen in search excerpts; the data download page itself could not be read) | https://api.worldbank.org/v2/sources/2/series/SP.POP.TOTL.MA.IN/metadata?format=json and https://population.un.org/WPP/Publications/Files/WPP2024_Methodology.pdf |
| NV.IND.TOTL.ZS | Country official statistics, National Statistical Offices (NSOs); National Accounts data files, Central Banks; Staff estimates, World Bank ( | World Bank label is CC BY 4.0; compiled by the World Bank from official national statistics | https://api.worldbank.org/v2/sources/2/series/NV.IND.TOTL.ZS/metadata?format=json and https://datacatalog.worldbank.org/search/dataset/0037712/World-Development-Indicators |
| NV.IND.MANF.ZS | Country official statistics, National Statistical Offices (NSOs); National Accounts data files, Central Banks; Staff estimates, World Bank ( | World Bank label is CC BY 4.0; compiled by the World Bank from official national statistics | https://api.worldbank.org/v2/sources/2/series/NV.IND.MANF.ZS/metadata?format=json and https://datacatalog.worldbank.org/search/dataset/0037712/World-Development-Indicators |
| NV.SRV.TOTL.ZS | Country official statistics, National Statistical Offices (NSOs); National Accounts data files, Central Banks; Staff estimates, World Bank ( | World Bank label is CC BY 4.0; compiled by the World Bank from official national statistics | https://api.worldbank.org/v2/sources/2/series/NV.SRV.TOTL.ZS/metadata?format=json and https://datacatalog.worldbank.org/search/dataset/0037712/World-Development-Indicators |
| EN.GHG.CH4.AG.MT.CE.AR5 | EDGAR (Emissions Database for Global Atmospheric Research) Community GHG Database, Joint Research Centre (JRC) - European Commission, uri: h | World Bank label is CC BY 4.0; EDGAR methane is EU material under CC BY 4.0 (only its CO2 uses IEA data) | https://api.worldbank.org/v2/sources/2/series/EN.GHG.CH4.AG.MT.CE.AR5/metadata?format=json and https://edgar.jrc.ec.europa.eu/dataset_ghg2024 |
| EN.GHG.CH4.WA.MT.CE.AR5 | EDGAR (Emissions Database for Global Atmospheric Research) Community GHG Database, Joint Research Centre (JRC) - European Commission, uri: h | World Bank label is CC BY 4.0; EDGAR methane is EU material under CC BY 4.0 (only its CO2 uses IEA data) | https://api.worldbank.org/v2/sources/2/series/EN.GHG.CH4.WA.MT.CE.AR5/metadata?format=json and https://edgar.jrc.ec.europa.eu/dataset_ghg2024 |
| EN.GHG.CH4.FE.MT.CE.AR5 | EDGAR (Emissions Database for Global Atmospheric Research) Community GHG Database, Joint Research Centre (JRC) - European Commission, uri: h | World Bank label is CC BY 4.0; EDGAR methane is EU material under CC BY 4.0 (only its CO2 uses IEA data) | https://api.worldbank.org/v2/sources/2/series/EN.GHG.CH4.FE.MT.CE.AR5/metadata?format=json and https://edgar.jrc.ec.europa.eu/dataset_ghg2024 |
| EN.GHG.CH4.BU.MT.CE.AR5 | EDGAR (Emissions Database for Global Atmospheric Research) Community GHG Database, Joint Research Centre (JRC) - European Commission, uri: h | World Bank label is CC BY 4.0; EDGAR methane is EU material under CC BY 4.0 (only its CO2 uses IEA data) | https://api.worldbank.org/v2/sources/2/series/EN.GHG.CH4.BU.MT.CE.AR5/metadata?format=json and https://edgar.jrc.ec.europa.eu/dataset_ghg2024 |
| EN.GHG.CH4.IC.MT.CE.AR5 | EDGAR (Emissions Database for Global Atmospheric Research) Community GHG Database, Joint Research Centre (JRC) - European Commission, uri: h | World Bank label is CC BY 4.0; EDGAR methane is EU material under CC BY 4.0 (only its CO2 uses IEA data) | https://api.worldbank.org/v2/sources/2/series/EN.GHG.CH4.IC.MT.CE.AR5/metadata?format=json and https://edgar.jrc.ec.europa.eu/dataset_ghg2024 |
| EN.GHG.CH4.TR.MT.CE.AR5 | EDGAR (Emissions Database for Global Atmospheric Research) Community GHG Database, Joint Research Centre (JRC) - European Commission, uri: h | World Bank label is CC BY 4.0; EDGAR methane is EU material under CC BY 4.0 (only its CO2 uses IEA data) | https://api.worldbank.org/v2/sources/2/series/EN.GHG.CH4.TR.MT.CE.AR5/metadata?format=json and https://edgar.jrc.ec.europa.eu/dataset_ghg2024 |
| EN.GHG.CH4.PI.MT.CE.AR5 | EDGAR (Emissions Database for Global Atmospheric Research) Community GHG Database, Joint Research Centre (JRC) - European Commission, uri: h | World Bank label is CC BY 4.0; EDGAR methane is EU material under CC BY 4.0 (only its CO2 uses IEA data) | https://api.worldbank.org/v2/sources/2/series/EN.GHG.CH4.PI.MT.CE.AR5/metadata?format=json and https://edgar.jrc.ec.europa.eu/dataset_ghg2024 |
| EN.GHG.CH4.IP.MT.CE.AR5 | EDGAR (Emissions Database for Global Atmospheric Research) Community GHG Database, Joint Research Centre (JRC) - European Commission, uri: h | World Bank label is CC BY 4.0; EDGAR methane is EU material under CC BY 4.0 (only its CO2 uses IEA data) | https://api.worldbank.org/v2/sources/2/series/EN.GHG.CH4.IP.MT.CE.AR5/metadata?format=json and https://edgar.jrc.ec.europa.eu/dataset_ghg2024 |

## Rejected World Bank indicators

| Indicator | Why | Evidence |
| --- | --- | --- |
| NY.GDP.MKTP.KD.ZG | World Bank label is CC BY 4.0; compiled from national statistics and OECD national accounts (OECD default licence is CC BY 4.0 from July 2024; its terms page blocked direct reading, so this rests on search excerpts). Dropped on 3 Dec 2026: the OECD terms could not be read first-hand | https://api.worldbank.org/v2/sources/2/series/NY.GDP.MKTP.KD.ZG/metadata?format=json and https://www.oecd.org/en/about/oecd-open-by-default-policy.html |
| NV.AGR.TOTL.KD.ZG | World Bank label is CC BY 4.0; compiled from national statistics and OECD national accounts (OECD default licence is CC BY 4.0 from July 2024; its terms page blocked direct reading, so this rests on search excerpts). Dropped on 3 Dec 2026: the OECD terms could not be read first-hand | https://api.worldbank.org/v2/sources/2/series/NV.AGR.TOTL.KD.ZG/metadata?format=json and https://www.oecd.org/en/about/oecd-open-by-default-policy.html |
| NV.AGR.TOTL.ZS | World Bank label is CC BY 4.0; compiled from national statistics and OECD national accounts (OECD default licence is CC BY 4.0 from July 2024; its terms page blocked direct reading, so this rests on search excerpts). Dropped on 3 Dec 2026: the OECD terms could not be read first-hand | https://api.worldbank.org/v2/sources/2/series/NV.AGR.TOTL.ZS/metadata?format=json and https://www.oecd.org/en/about/oecd-open-by-default-policy.html |
| EG.ELC.HYRO.ZS | Electricity mix is sourced from the IEA. The World Bank label says CC BY 4.0, but the upstream terms could not be shown to agree. Stands for all the electricity-mix indicators | https://api.worldbank.org/v2/sources/2/series/EG.ELC.HYRO.ZS/metadata?format=json |
| EN.GHG.CO2.TR.MT.CE.AR5 | EDGAR CO2 is built on IEA data under CC BY-NC-ND 4.0, whatever the World Bank label says | https://api.worldbank.org/v2/sources/2/series/EN.GHG.CO2.TR.MT.CE.AR5/metadata?format=json and https://edgar.jrc.ec.europa.eu/dataset_ghg2024 |
| TX.VAL.FOOD.ZS.UN | UN Comtrade forbids redistribution without written permission | https://api.worldbank.org/v2/sources/2/series/TX.VAL.FOOD.ZS.UN/metadata?format=json and https://comtrade.un.org/LicenseAgreement |
| TX.VAL.AGRI.ZS.UN | UN Comtrade forbids redistribution without written permission | https://api.worldbank.org/v2/sources/2/series/TX.VAL.AGRI.ZS.UN/metadata?format=json and https://comtrade.un.org/LicenseAgreement |
| TX.VAL.FUEL.ZS.UN | UN Comtrade forbids redistribution without written permission | https://api.worldbank.org/v2/sources/2/series/TX.VAL.FUEL.ZS.UN/metadata?format=json and https://comtrade.un.org/LicenseAgreement |
| TX.VAL.MMTL.ZS.UN | UN Comtrade forbids redistribution without written permission | https://api.worldbank.org/v2/sources/2/series/TX.VAL.MMTL.ZS.UN/metadata?format=json and https://comtrade.un.org/LicenseAgreement |
| TX.VAL.MANF.ZS.UN | UN Comtrade forbids redistribution without written permission | https://api.worldbank.org/v2/sources/2/series/TX.VAL.MANF.ZS.UN/metadata?format=json and https://comtrade.un.org/LicenseAgreement |
| TM.VAL.FOOD.ZS.UN | UN Comtrade forbids redistribution without written permission | https://api.worldbank.org/v2/sources/2/series/TM.VAL.FOOD.ZS.UN/metadata?format=json and https://comtrade.un.org/LicenseAgreement |
| TM.VAL.AGRI.ZS.UN | UN Comtrade forbids redistribution without written permission | https://api.worldbank.org/v2/sources/2/series/TM.VAL.AGRI.ZS.UN/metadata?format=json and https://comtrade.un.org/LicenseAgreement |
| TM.VAL.FUEL.ZS.UN | UN Comtrade forbids redistribution without written permission | https://api.worldbank.org/v2/sources/2/series/TM.VAL.FUEL.ZS.UN/metadata?format=json and https://comtrade.un.org/LicenseAgreement |
| TM.VAL.MMTL.ZS.UN | UN Comtrade forbids redistribution without written permission | https://api.worldbank.org/v2/sources/2/series/TM.VAL.MMTL.ZS.UN/metadata?format=json and https://comtrade.un.org/LicenseAgreement |
| TM.VAL.MANF.ZS.UN | UN Comtrade forbids redistribution without written permission | https://api.worldbank.org/v2/sources/2/series/TM.VAL.MANF.ZS.UN/metadata?format=json and https://comtrade.un.org/LicenseAgreement |
| TX.VAL.TECH.MF.ZS | UN Comtrade forbids redistribution without written permission | https://api.worldbank.org/v2/sources/2/series/TX.VAL.TECH.MF.ZS/metadata?format=json and https://comtrade.un.org/LicenseAgreement |
| FP.CPI.TOTL.ZG | Sourced from the IMF; its upstream terms were not verified | https://api.worldbank.org/v2/sources/2/series/FP.CPI.TOTL.ZG/metadata?format=json |
| FR.INR.RINR | Sourced from the IMF; its upstream terms were not verified | https://api.worldbank.org/v2/sources/2/series/FR.INR.RINR/metadata?format=json |
| FI.RES.TOTL.CD | Sourced from the IMF; its upstream terms were not verified | https://api.worldbank.org/v2/sources/2/series/FI.RES.TOTL.CD/metadata?format=json |
| BN.CAB.XOKA.GD.ZS | Sourced from the IMF; its upstream terms were not verified | https://api.worldbank.org/v2/sources/2/series/BN.CAB.XOKA.GD.ZS/metadata?format=json |
| GC.TAX.GSRV.RV.ZS | Sourced from the IMF; its upstream terms were not verified | https://api.worldbank.org/v2/sources/2/series/GC.TAX.GSRV.RV.ZS/metadata?format=json |
| BX.KLT.DINV.WD.GD.ZS | Sourced from the IMF; its upstream terms were not verified | https://api.worldbank.org/v2/sources/2/series/BX.KLT.DINV.WD.GD.ZS/metadata?format=json |
| BX.TRF.PWKR.DT.GD.ZS | Sourced from the IMF; its upstream terms were not verified | https://api.worldbank.org/v2/sources/2/series/BX.TRF.PWKR.DT.GD.ZS/metadata?format=json |
| BX.GSR.TRAN.ZS | Sourced from the IMF; its upstream terms were not verified | https://api.worldbank.org/v2/sources/2/series/BX.GSR.TRAN.ZS/metadata?format=json |
| TX.VAL.TRAN.ZS.WT | Sourced from the IMF; its upstream terms were not verified | https://api.worldbank.org/v2/sources/2/series/TX.VAL.TRAN.ZS.WT/metadata?format=json |
| TX.VAL.TRVL.ZS.WT | Sourced from the IMF; its upstream terms were not verified | https://api.worldbank.org/v2/sources/2/series/TX.VAL.TRVL.ZS.WT/metadata?format=json |
| IT.CEL.SETS.P2 | Sourced from the ITU; its upstream terms were not verified | https://api.worldbank.org/v2/sources/2/series/IT.CEL.SETS.P2/metadata?format=json |
| IT.NET.USER.ZS | Sourced from the ITU; its upstream terms were not verified | https://api.worldbank.org/v2/sources/2/series/IT.NET.USER.ZS/metadata?format=json |
| IT.MLT.MAIN.P2 | Sourced from the ITU; its upstream terms were not verified | https://api.worldbank.org/v2/sources/2/series/IT.MLT.MAIN.P2/metadata?format=json |
| ST.INT.ARVL | Sourced from UN Tourism; its upstream terms were not verified, and the series ends in 2020 | https://api.worldbank.org/v2/sources/2/series/ST.INT.ARVL/metadata?format=json |
| IS.AIR.PSGR | Sourced from ICAO; its upstream terms were not verified | https://api.worldbank.org/v2/sources/2/series/IS.AIR.PSGR/metadata?format=json |
| IS.RRS.TOTL.KM | Sourced from the UIC; its upstream terms were not verified | https://api.worldbank.org/v2/sources/2/series/IS.RRS.TOTL.KM/metadata?format=json |
| IP.PAT.RESD | Sourced from WIPO; its upstream terms were not verified | https://api.worldbank.org/v2/sources/2/series/IP.PAT.RESD/metadata?format=json |
| SE.XPD.TOTL.GD.ZS | Sourced from UNESCO UIS; its upstream terms were not verified | https://api.worldbank.org/v2/sources/2/series/SE.XPD.TOTL.GD.ZS/metadata?format=json |
| SE.PRM.ENRL.TC.ZS | Sourced from UNESCO UIS; its upstream terms were not verified | https://api.worldbank.org/v2/sources/2/series/SE.PRM.ENRL.TC.ZS/metadata?format=json |
| GB.XPD.RSDV.GD.ZS | Sourced from UNESCO UIS; its upstream terms were not verified | https://api.worldbank.org/v2/sources/2/series/GB.XPD.RSDV.GD.ZS/metadata?format=json |
| IP.JRN.ARTC.SC | Sourced from the NSF; its upstream terms were not verified | https://api.worldbank.org/v2/sources/2/series/IP.JRN.ARTC.SC/metadata?format=json |
| NY.GDP.TOTL.RT.ZS | World Bank label is CC BY 4.0; left out because it was not needed or is too smooth for a good chart | https://api.worldbank.org/v2/sources/2/series/NY.GDP.TOTL.RT.ZS/metadata?format=json |
| ER.H2O.FWAG.ZS | World Bank label is CC BY 4.0; left out because it was not needed or is too smooth for a good chart | https://api.worldbank.org/v2/sources/2/series/ER.H2O.FWAG.ZS/metadata?format=json |
| SP.DYN.TFRT.IN | World Bank label is CC BY 4.0; left out because it was not needed or is too smooth for a good chart | https://api.worldbank.org/v2/sources/2/series/SP.DYN.TFRT.IN/metadata?format=json |
| SP.POP.1564.TO.ZS | World Bank label is CC BY 4.0; left out because it was not needed or is too smooth for a good chart | https://api.worldbank.org/v2/sources/2/series/SP.POP.1564.TO.ZS/metadata?format=json |
| SP.POP.80UP.FE.5Y | World Bank label is CC BY 4.0; left out because it was not needed or is too smooth for a good chart | https://api.worldbank.org/v2/sources/2/series/SP.POP.80UP.FE.5Y/metadata?format=json |
| SP.POP.80UP.MA.5Y | World Bank label is CC BY 4.0; left out because it was not needed or is too smooth for a good chart | https://api.worldbank.org/v2/sources/2/series/SP.POP.80UP.MA.5Y/metadata?format=json |
| SL.UEM.TOTL.ZS | World Bank label is CC BY 4.0; left out because it was not needed or is too smooth for a good chart | https://api.worldbank.org/v2/sources/2/series/SL.UEM.TOTL.ZS/metadata?format=json |
| SP.RUR.TOTL.ZS | World Bank label is CC BY 4.0; left out because it was not needed or is too smooth for a good chart | https://api.worldbank.org/v2/sources/2/series/SP.RUR.TOTL.ZS/metadata?format=json |
| AG.PRD.LVSK.XD | World Bank label is CC BY 4.0; left out because it was not needed or is too smooth for a good chart | https://api.worldbank.org/v2/sources/2/series/AG.PRD.LVSK.XD/metadata?format=json |
| AG.PRD.CROP.XD | World Bank label is CC BY 4.0; left out because it was not needed or is too smooth for a good chart | https://api.worldbank.org/v2/sources/2/series/AG.PRD.CROP.XD/metadata?format=json |
| NE.GDI.TOTL.ZS | World Bank label is CC BY 4.0; left out because it was not needed or is too smooth for a good chart | https://api.worldbank.org/v2/sources/2/series/NE.GDI.TOTL.ZS/metadata?format=json |

## NOAA / NCEI: kept

Global Summary of the Month, stations in US states and Puerto Rico only. "Environmental data and information
produced by NOAA or any Federal agency ... are in the public domain in the United States" (NCEI-PD-10-2-02,
section 4a: https://www.ncei.noaa.gov/sites/default/files/2023-12/NCEI%20PD-10-2-02%20-%20Open%20Data%20Policy%20Signed.pdf).
The dataset page states no licence of its own, only a warranty disclaimer and a citation request:
https://www.ncei.noaa.gov/metadata/geoportal/rest/metadata/item/gov.noaa.ncdc:C00946/html.
Cite: Lawrimore et al. (2016), Global Summary of the Month, Version 1, https://doi.org/10.7289/V5QV3JJ5.
Other countries' stations were not used: their data may carry other terms.

## Wikimedia pageviews: kept

"Data provided by the API is available under the CC0 1.0 license":
https://doc.wikimedia.org/generated-data-platform/aqs/analytics-api/documentation/access-policy.html.
Only view counts are used, no article text or images.

## US National Park Service visitor statistics: kept

Monthly recreation visits per park unit, 2000-2025, from the NPS IRMA Stats REST API
(https://irmaservices.nps.gov/v3/rest/stats/visitation), as published in the NPS Visitor Use Statistics data
package, which data.gov lists under CC0 1.0: https://catalog.data.gov/dataset/nps-visitor-use-statistics-data-package-2025.
The figures are also a work of the US federal government. Recent months may include NPS estimates.
Players can check any figure at https://irma.nps.gov/Stats/.

## US Social Security Administration baby names: kept

National baby-name counts (names given to at least 5 babies of one sex in a year, 1880-2025) from Social Security
card applications: a US federal work in the public domain; data.gov lists it as CC0 1.0:
https://catalog.data.gov/dataset/baby-names-from-social-security-card-applications-national-data.
ssa.gov refuses automated clients, so the same SSA names.zip data is taken as CSV from a CC0 1.0 copy pinned to commit
b10af862de8b3bb8d315b2e11d1a334813b3ed8d: https://huggingface.co/datasets/nkrishnaswami/us-ssa-baby-names-national
(its README: the data comes from SSA names.zip and the compilation is CC0 1.0). Counts were spot-checked against the
CC0 babynames R package (https://github.com/hadley/babynames). Only counts are used. Charts link to
https://www.ssa.gov/oact/babynames/.

## FiveThirtyEight data: kept

"Unless otherwise noted, our data sets are available under the Creative Commons Attribution 4.0 International License"
(https://github.com/fivethirtyeight/data/blob/master/README.md; https://creativecommons.org/licenses/by/4.0/).
Used: thanksgiving-2015 (SurveyMonkey poll), steak-survey and candy-power-ranking. Only answer counts and win
rates are used, credited to FiveThirtyEight on every chart.

## Our World in Data: kept

"All visualizations, data, and code produced by Our World in Data are completely open access under the Creative
Commons BY license" (https://ourworldindata.org/faqs#can-i-use-or-reproduce-your-data). The two series used come
from the World Bank / ITU (internet users) and FAO (meat supply), both CC BY 4.0. Credited on every chart.
