# Launch costs gate every space frontier

On conservative, evidence-based assumptions, the space economy grows steadily but stays small next to the world economy. It was **$686B in 2025** and reaches roughly **$1.35T by 2035 and $2.9T by 2050** in constant dollars in a central case. Every frontier sector depends on one variable: the price of putting mass in orbit. The strongest independent evidence is an experience curve built from 4,405 launches. It shows average launch costs falling **about 21% per doubling of cumulative payload**, which implies about **$1,600/kg in 2030 and $300/kg in 2040**, far above the $10–20/kg Elon Musk has promised. Starship first reached orbit in September 2026 and has not yet transferred propellant between ships. Orbital AI compute is the only frontier with enough demand behind it to matter for KAIROS. A conservative central path stays near zero through 2030 and reaches **about 2.5 GW in 2035 and about 40 GW by 2050**, far short of the 175 GW that SpaceX's FCC-approved million-satellite plan implies by 2040. Even at that scale, it overtakes broadband as the main driver of launch mass and debris. The other frontiers stay small: space solar power is negligible for grids before 2050 (1–5 GW central), the Moon hosts tens of people and a few hundred tonnes a year of water mined in place (ISRU) by 2050, Mars holds 50–300 people and belongs in the model only as a spending line, and asteroid mining gives no relief on nickel, cobalt or rare earths before 2076. An ASI arriving around 2027 changes little before 2030, because hardware already in the pipeline sets near-term schedules. After that it plausibly pulls milestones forward 2–5 years and multiplies post-2040 scale 3–10×. It cannot repeal radiator physics, the roughly 10 GW capacity of the energy-optimal dawn–dusk orbit, 26-month Mars launch windows, chip-fab output or orbital debris, and KAIROS should impose all five as explicit caps. Company claims typically run an order of magnitude or more ahead of independent estimates, so the central case follows independent analysts and treats official and corporate dates as the optimistic bound.

## Launch prices fall about 21% per doubling, not 99%

Throughout this report, **Low** means slow progress, **Central** a deliberately conservative median, **High** an optimistic path without superintelligence, and **ASI** the branch in which superintelligence arrives around 2027. Figures with links come from the cited sources. Recommended parameters are this report's synthesis of those sources, and the consolidated tables at the end tag each one as independent evidence, company claim or judgment.

The best anchor for launch costs is a July 2026 PNAS Nexus study by Alessio Terzi and Francesco Nicoli. It covers **4,405 launches from 1960 to 2025** and finds that the average cost to low Earth orbit (LEO) fell **96%, from $87,023/kg to $3,868/kg** in 2024 dollars ([Space.com](https://www.space.com/space-exploration/launches-spacecraft/rocket-launch-costs-have-dropped-96-percent-since-1960-how-low-can-they-go)). The fitted learning rate is **about 21% per doubling of cumulative payload**: about 17% in the Cold War, about 44% after 1989, but only **6–8% within a single rocket family**. For comparison, solar PV modules learned at about 20% ([New Space Economy](https://newspaceeconomy.ca/2026/08/22/how-fast-are-space-launch-costs-falling/?noamp=mobile)).

The within-family figure matters most for modelling. Launch gets cheaper when a new architecture such as reuse arrives, not through production learning on an existing rocket, so the 2030s trajectory depends on whether Starship becomes a routinely reused vehicle. The authors' central projection is **about $1,600/kg in 2030 and $300/kg in 2040**. Their conservative case cuts costs 45% by 2030 and 75% by 2040, which the reporting outlet computes as **about $2,130/kg and $970/kg** ([New Space Economy](https://newspaceeconomy.ca/2026/08/22/how-fast-are-space-launch-costs-falling/?noamp=mobile)). They caution that SpaceX carries about 75% of payload and has a would-be monopolist's reasons to hold prices up, that geopolitics pushes states back toward expensive domestic rockets, and that "forecasting at a structural break is very hard" ([Space.com](https://www.space.com/space-exploration/launches-spacecraft/rocket-launch-costs-have-dropped-96-percent-since-1960-how-low-can-they-go)).

Prices are already falling more slowly than costs. Falcon 9's list price rose from **$62M in 2018 (about $2,720/kg)** to **about $74M in early 2026 (about $3,246/kg at 22.8 t)** ([New Space Economy](https://newspaceeconomy.ca/2026/06/21/how-accurate-were-elon-musks-falcon-9-and-starship-kg-claims/?amp=1)). Over the same period one booster flew its 35th mission ([Aerospace Corp](https://csps.aerospace.org/sites/default/files/2026-06/Jones_SuperHeavyLift_FINAL20260614.pdf)). Reuse has almost certainly cut SpaceX's internal costs, and the gap between cost and price is margin.

Competition is arriving but is not yet operational. **China** recovered its first orbital-class boosters in 2026: the Long March 10B booster was caught by wires on an offshore barge on 10 July, and LandSpace's Zhuque-3 landed on legs at Minqin on 19 August ([Spaceflight Now](https://spaceflightnow.com/2026/08/19/landspace-becomes-first-commercial-chinese-company-to-land-an-orbital-class-booster/)). **Blue Origin's New Glenn** reused a booster in April 2026 but has been grounded since a May hotfire explosion, with return to flight targeted for January 2027 ([SpaceNexus](https://spacenexus.us/releases/launch-cadence/2026-11)). **Rocket Lab's Neutron** slipped to 2027 ([Light Reading](https://lightreading.com/satellite/rocket-lab-s-first-neutron-rocket-launch-delayed-to-2027)). Real price pressure on SpaceX is therefore a 2028–2032 event, and the central case keeps a monopoly premium until about 2030.

KAIROS needs two launch-price series. The **average price across all vehicles** follows Terzi and Nicoli and feeds the launch-services block. The **frontier heavy-lift price** is what bulk-mass sectors pay: orbital compute, space solar, and lunar and Mars logistics. It draws on Aerospace Corporation's Starship cost scenarios, Terzi and Nicoli's service-entry estimate, Google's learning-curve projection and Citi's reuse case. Values to 2040 rest on those sources. Values from 2050 onward are this report's extrapolations, using declines of 5–8% a year (Low) and about 10% a year (Central) that flatten toward a floor set mainly by propellant.

| Price to LEO, $/kg (2024–25 USD) | 2025–26 | 2030 | 2035 | 2040 | 2050 | 2076 |
|---|---|---|---|---|---|---|
| Average, all vehicles: Low | 3,900 | 2,100–2,500 | ~1,500 | 900–1,200 | 400–700 | 150–400 |
| Average, all vehicles: Central | 3,900 | ~1,600 | ~700 | ~300 | 100–200 | 30–100 |
| Average, all vehicles: High | 3,900 | 500–1,000 | ~300 | 70–150 | 20–70 | 10–30 |
| Frontier heavy-lift: Low | 1,400–3,250 | 1,200–2,000 | 700–1,000 | 500–700 | 300–500 | 150–300 |
| Frontier heavy-lift: Central | 1,400–3,250 | 500–1,000 | 300–500 | 200–300 | 100–200 | 30–100 |
| Frontier heavy-lift: High | 1,400–3,250 | 300–500 | 150–250 | 70–150 | 30–70 | 10–30 |

The 2026 frontier range runs from Falcon Heavy reusable at **about $1,400/kg ($90M for 64 t)** to a dedicated Falcon 9 at about $3,250/kg ([Aerospace Corp](https://csps.aerospace.org/sites/default/files/2026-06/Jones_SuperHeavyLift_FINAL20260614.pdf); [New Space Economy](https://newspaceeconomy.ca/2026/06/21/how-accurate-were-elon-musks-falcon-9-and-starship-kg-claims/?amp=1)).

Regions that keep their own expendable launchers for sovereignty will pay more; this covers the EU on Ariane 6, India and Japan. Europe flew **8 launches in 2025, against 181 for the US and 92 for China** ([Payload](https://payloadspace.com/2025-orbital-launch-attempts-by-country/)). No source puts a number on this premium. A judgment-based multiplier of **2–5× on the frontier price (central 3×) through the 2030s**, narrowing as Chinese and European reusable rockets mature, captures Terzi and Nicoli's warning about autarky.

### Starship reached orbit in 2026 but has no cost record yet

Starship's 2026 record shows real progress but no cost data. **Flight 14 on 28 September** reached orbit for the first time and deployed 26 Starlink V3 satellites. On **Flight 15**, Ship 42 was caught by the tower on 14 November after about 22.5 hours, the first catch of a ship returning from orbit, although the booster's catch was aborted and it was lost. **Ship-to-ship propellant transfer**, which every lunar and Mars architecture needs, had not been attempted by December 2026; SpaceX targets early 2027 ([SpaceNexus](https://spacenexus.us/starship); [New Space Economy](https://newspaceeconomy.ca/2026/11/14/starship-flight-15-historic-spacecraft-catch-successful-satellite-deployment-and-a-lost-booster/?amp=1)).

SpaceX's own figures set an aspirational floor. In 2019 the company cited about **$2M per mission including $0.9M of propellant**, which implies $13–20/kg. In 2022 Musk said he was "highly confident" of **under $10M all-in within 2–3 years** ([New Space Economy](https://newspaceeconomy.ca/2026/06/21/how-accurate-were-elon-musks-falcon-9-and-starship-kg-claims/?amp=1)). In late 2026 he set a target of **10,000 Starship launches a year by 2030** ([Space.com](https://www.space.com/space-exploration/launches-spacecraft/spacex-starship-flight-15-chopsticks-double-catch-super-heavy-ship)). Independent estimates are far higher. Aerospace Corporation's June 2026 scenarios put Starship's cost at **$733–900/kg on first flight, falling to $67–233/kg after ten reuses**. The spread depends on whether the vehicle costs $50M or $100M and whether refurbishment costs 20% or 35% of vehicle value ([Aerospace Corp](https://csps.aerospace.org/sites/default/files/2026-06/Jones_SuperHeavyLift_FINAL20260614.pdf)). Citi's base case is **$300/kg by 2040** with about ten reuses, with $30/kg as its best case ([NBC/Citi](https://www.nbcchicago.com/news/business/money-report/the-space-industry-is-on-its-way-to-reach-1-trillion-in-revenue-by-2040-citi-says/2838526/?amp=1)).

The conservative reading has four parts. Operational Starlink deployment and first propellant transfer come in 2027–2028. Effective cost is $500–1,000/kg in 2027–2030, falling to $100–250/kg by the mid-2030s. Musk's $10–20/kg is a long-run floor, set by propellant at about $6–9/kg. Only the High and ASI cases approach it.

### Upmass should be endogenous because frontier demand will dwarf today's

2025 set records: **325–329 orbital launch attempts, about 4,500 spacecraft (85% launched by SpaceX) and about 2,712 t of upmass** ([BryceTech](https://www.brycetech.com/reports/report-documents/global-orbital-activity-2025/BryceTech_Orbital_Launches_2025.pdf); [Payload](https://payloadspace.com/2025-orbital-launch-attempts-by-country/)). In 2026 launch counts went flat at **281 attempts through November**, three fewer than a year earlier ([SpaceNexus](https://spacenexus.us/releases/launch-cadence/2026-11)). Mass per launch, however, keeps rising: Starlink V3 satellites weigh about 2 t, against 575 kg for V2 Mini ([Aerospace Corp](https://csps.aerospace.org/sites/default/files/2026-06/Jones_SuperHeavyLift_FINAL20260614.pdf)). Payload mass has grown **about 31% a year since 2020**, against 4% in 2000–2019. US policy now targets **1,000+ launches and reentries a year by 2030** ([New Space Economy](https://newspaceeconomy.ca/2026/08/22/how-fast-are-space-launch-costs-falling/?noamp=mobile)). KAIROS should therefore model mass, not launch counts.

Terzi and Nicoli's payload-growth scenarios of **7.5%, 13.3% and 21% a year** give about **5,600, 9,500 and 18,000 t a year by 2035**. This report treats those as the base demand from today's markets (broadband constellations, Earth observation, government and crew), with growth slowing after 2035. That base cannot carry the frontier sectors. The central orbital-compute path of **10 GW in 2040**, at 20 kg/kW with five-year hardware life, needs about **40 kt a year of replacement launch alone**, roughly three times the base.

The recommended structure sets **total upmass** equal to base demand plus the mass demanded by orbital compute, space solar, and lunar and Mars logistics. A **launch-capacity constraint** caps that total, and **price** follows a Wright's-law curve on cumulative mass. The structure checks out against Google's own analysis, which concluded that prices fall below $200/kg only after **about 370,000 t of additional launches, or about 1,800 Starship flights** ([Tim Harper summary of Google's paper](https://timharper.net/?p=3527)). In the central case, cumulative upmass crosses that threshold around 2040, matching the central frontier price of $200–300/kg that year. This coupling is the most important structural point in the space block: **orbital compute is the demand that would make Starship's cost curve real, and cheaper launch in turn makes orbital compute viable**.

## A $686B space economy runs on ground gear, broadband and governments

The Space Foundation puts the global space economy at **$686B in 2025, up 12%**, with a five-year compound growth rate of 9.8% ([Exterra summary of Space Foundation](https://www.exterrajsc.com/p/global-space-economy-grows-12-to); [Space Foundation](https://www.spacefoundation.org/wp-content/uploads/2026/07/SF-GSE-REPORT-2026July-FOR-RELEASE.pdf)). It is **79% commercial ($544B)** and **about $141B government**. Satellite-navigation devices plus ground stations and equipment are the largest commercial slice at **$420B**. In-space servicing grew 23% and lunar activities 43%, both from small bases.

Forecasts diverge mainly because they define the economy differently:

| Forecaster | Estimate | Notes |
|---|---|---|
| McKinsey/WEF | **$630B (2023) to $1.8T by 2035**, inflation-adjusted, about 9% a year | [McKinsey](https://www.mckinsey.com/industries/aerospace-and-defense/our-insights/space-the-1-point-8-trillion-dollar-opportunity-for-global-economic-growth) |
| Morgan Stanley | **About $1T by 2040**, of which internet services $412B (39%) | Starting base about $339B, half the Space Foundation figure ([Motley Fool](https://www.fool.com/investing/2026/07/21/morgan-stanley-projects-space-economy-could-reach/?.tsrc=rss)) |
| Citi | **$1T by 2040**, from $424B in 2020 | [NBC/Citi](https://www.nbcchicago.com/news/business/money-report/the-space-industry-is-on-its-way-to-reach-1-trillion-in-revenue-by-2040-citi-says/2838526/?amp=1) |
| US BEA (narrow GDP accounting) | **2.4% a year nominal in 2012–2023**, and 0.6% real in 2023 | [Aerospace Corp](https://csps.aerospace.org/sites/default/files/2026-06/Jones_SuperHeavyLift_FINAL20260614.pdf) |

KAIROS should use the Space Foundation definition for continuity and apply real growth rates only within it:

| Period | Low | Central | High |
|---|---|---|---|
| To 2035 | 4% | 7% | 9.5% (near McKinsey) |
| 2035–2050 | 3% | 5% | 7% |
| 2050–2076 | about 2% | 3–4% | about 4.5% |

These rates give about **$1.0T, $1.35T and $1.7T in 2035**, and **$1.6T, $2.9T and $4.7T in 2050**. KAIROS's own 2025 regional GDP baseline sums to about $113T, so space is **about 0.6% of world output today**.

SpaceX's May 2026 IPO filing matters for the finance block. It shows **2025 revenue above $18B**, a **net loss of about $4.9B**, Starlink revenue of about $11B and Starship R&D of $3.0B. It also discloses a raise of about $75B at a **reported $1.75T valuation** ([TechCrunch](https://techcrunch.com/2026/05/20/the-spacex-ipo-filing-has-arrived/)). That valuation prices orbital compute and Mars far above current cash flows, and KAIROS should treat it as a channel for a space-capital boom and bust.

Government spending is about a fifth of the sector and increasingly military. Novaspace counts **$137.4B in 2025, of which $73.5B (54%) is defence**, and expects budgets to rise sharply from 2026, peak around 2028–2029 and slow after 2030 ([Novaspace](https://nova.space/?p=25616)). The US accounts for **$77–78B, or 57%** of world government space spending ([Exterra](https://www.exterrajsc.com/p/global-space-economy-grows-12-to)). Congress rejected a proposed NASA cut to $18.8B and **enacted $24.4B for FY2026**; the FY2027 request again asks for $18.8B but raises Exploration to $8.5B ([SpacePolicyOnline](https://spacepolicyonline.com/?p=87877)). ESA secured a record **€22B three-year budget** in November 2025 ([Science|Business](https://sciencebusiness.net/news/aerospace/esa-members-agree-eu22-billion-three-year-budget)), and China states a goal of surpassing the US as the dominant space power by 2045 ([New Space Economy](https://newspaceeconomy.ca/2026/01/26/137-billion-reasons-why-the-space-economy-is-just-getting-started/?noamp=mobile)).

The table below maps published 2025 national budgets onto KAIROS's region keys. National European lines already include ESA contributions, so ESA is not added on top.

| KAIROS region | 2025 government space budget ($B) | Components (2025, $B) |
|---|---|---|
| US | 77–78 | NASA, Space Force, other agencies |
| CN | ~20 | 20.4 (opaque estimate) |
| EU | ~14–16 | EU direct 3.3, France 3.6, Italy 3.3, Germany 2.6, Spain 0.8, others |
| EAA (Japan, Korea, Taiwan) | ~8 | Japan 6.8, South Korea 1.2, Taiwan not found |
| REU (Russia and wider Eurasia) | ~6.3–6.5 | Russia 6.3 |
| OAE (Other advanced) | ~3–3.5 | UK 1.2, Canada 1.1, Australia 0.6, Israel 0.2 (excluding classified) |
| IN | ~1.8 | ISRO |
| MENA | ~1.3–1.5+ | UAE 0.57, Saudi Arabia 0.53; Türkiye and Iran not quantified |
| LAM, SSA, SEA | <1 each | Not quantified in sources |

Source for the budget lines: [New Space Economy, republishing the 2025 table](https://newspaceeconomy.ca/2026/01/26/137-billion-reasons-why-the-space-economy-is-just-getting-started/?noamp=mobile).

The projection rule is **5–10% a year nominal growth in 2026–2029**, then growth in line with each region's GDP (2–3% real). Defence space should be modelled as part of military spending, because US civil budgets are under pressure while defence space grows.

## Company claims outrun independent estimates by an order of magnitude or more

Every frontier sector is gated by launch price and mass. In every one, the companies with capital at stake publish numbers well ahead of independent analysts. The table sets them side by side and gives the recommended central assumption, which follows the independent column.

| Sector | Company or advocate claim | Independent estimate | Recommended central |
|---|---|---|---|
| Launch | Musk: ~$10–20/kg; <$10M per flight | Aerospace Corp: $67–900/kg for Starship; Terzi and Nicoli: average $1,600/kg (2030), $300/kg (2040) | Frontier ~$700/kg (2030), ~$250/kg (2040) |
| Orbital compute | SpaceX: 1 GW/yr by end-2027, 100 GW/yr ~2030, 10 kg/kW; Starcloud: energy "20× cheaper" | ~3× terrestrial capital cost per GW; 21–78 kg/kW; tens of MW by early 2030s; ~10 GW dawn–dusk band | 0.3 GW (2030), 2.5 GW (2035), 40 GW (2050) |
| Space solar power | Space Energy Initiative: £10–30/MWh; Space Solar: MW system in ~5 years | NASA: $610–1,590/MWh baseline; DESNZ nth-of-a-kind (NOAK) £87–129/MWh in 2040 | First 100 MW–1 GW plant 2045–48; 1–5 GW by 2050 |
| Moon | NASA: continuous presence by 2032; China: crewed landing before 2030 | Artemis slip ~0.55–0.6 years per calendar year; 1 of 4 commercial landers fully succeeded | US landing 2029; US outpost 2036–40; ~30 people (2050) |
| Helium-3 | Interlune: ~$20M/kg, pilot plant by 2029 | Terrestrial market ~$60–110M/yr; no D-He3 fusion before 2050s | 1–5 kg/yr (2040–2050) |
| Mars | Musk: city start in 5–7 years (from 2026), 1M people, $100–500k ticket | ~$683M per early seat; 13–15 launches per 100 t landed; ~110 minimum settlers | First crew ~2039–41; ~150 people (2050) |
| Asteroid mining | "Trillions" per asteroid; AstroForge mining "before end of decade" | Platinum + palladium market ~$13B/yr; platinum viable only in narrow conditions | ~2 t of platinum-group metals/yr delivered (2050) |
| In-space manufacturing | $4.6B (2030) to $62.8B (2040) (MarketsandMarkets) | ZBLAN fibre gain ≤2×; Varda best case ~$28M/yr in 2027 | ~$1B (2030), ~$5B (2040) |

### Orbital compute is the one frontier with macro-scale demand

As of December 2026, orbital AI compute in operation probably totals **under 0.1 MW** worldwide. Starcloud-1 carries one Nvidia H100, and its radiator was too weak to run the chip at full power ([IEEE Spectrum](https://spectrum.ieee.org/orbital-data-center-hype)). Kepler runs about 40 Nvidia Orin edge processors on 10 laser-linked satellites ([TechCrunch](https://techcrunch.com/2026/04/13/the-largest-orbital-compute-cluster-is-open-for-business/)). China's Three-Body constellation has 12 satellites at 744 TOPS each ([Live Science](https://www.livescience.com/technology/computing/china-is-building-a-constellation-of-ai-supercomputers-in-space-and-just-launched-the-first-pieces)), and its Astro Light-1 peaks at **6 kW** ([The Star](https://www.thestar.com.my/aseanplus/aseanplus-news/2026/11/29/china-steps-up-plans-for-space-based-data-centre)).

2026 nonetheless turned the field into an industrial and regulatory race. On **25 November 2026** the FCC approved SpaceX's "Starmind" constellation: **1 million satellites at 500–1,002 km**, averaging **175 kW of compute power each** (250 kW peak), with milestones of **10% deployed by 2035, 50% by 2038 and 100% by 2040**. It required no further environmental review, set no cap on satellite numbers, and called concerns about reentry's atmospheric effects "speculative" ([Via Satellite](https://satellitetoday.com/connectivity/2026/11/25/fcc-approves-spacexs-1-million-satellite-orbital-data-center-constellation)). Other players moved too. Blue Origin has filed for 51,600 satellites ([GeekWire](https://www.geekwire.com/2026/blue-origin-data-center-space-race-project-sunrise/)). Starcloud raised money at a **$2.3B valuation** and targets 20 GW across 88,000 satellites ([SiliconANGLE](https://siliconangle.com/2026/08/21/starcloud-raises-250m-to-build-ai-data-centers-in-orbit/)). Google booked a dedicated New Glenn launch for **Q1 2029**, carrying satellites of roughly one data-center rack each ([Via Satellite](https://www.satellitetoday.com/launch/2026/11/19/google-orders-heavy-lift-launch-for-project-suncatcher-from-blue-origin/)). China announced a Beijing orbital hub "above the gigawatt level" by 2035 ([The Star](https://www.thestar.com.my/aseanplus/aseanplus-news/2026/11/29/china-steps-up-plans-for-space-based-data-centre)). Europe's ASCEND study targets 1 GW before 2050, conditional on a launcher with about one-tenth today's lifecycle emissions ([SpaceDaily/Thales](https://www.spacedaily.com/reports/Thales_Alenia_Space_reveals_results_of_ascend_feasibility_study_on_space_data_centers_999.html)).

SpaceX's company targets are **1 GW a year of space AI compute by end-2027, 10 GW a year about 2.5 years later, and 100 GW a year by about 2030**. They rest on an 11-million-sq-ft satellite factory in Bastrop, Texas ([Tom's Hardware](https://www.tomshardware.com/tech-industry/big-tech/spacex-unveils-11-million-square-foot-gigasat-factory-a-new-manufacturing-facility-for-space-based-data-centers-aims-for-1-gw-year-of-space-ai-compute-by-late-2027-from-its-satellites)). IEEE Spectrum notes Musk's record of missed deadlines: self-driving by 2017, humans on Mars by 2024 and 10,000 Optimus robots by end-2025 ([IEEE Spectrum](https://spectrum.ieee.org/orbital-data-center-hype)). That record argues for a default slip of 3–5 years or more.

Independent economics are harsh at today's prices. Andrew McCalip's open calculator puts a 1 GW orbital data centre at **about $42.4B, nearly 3× the ground equivalent**, with ground power at **$570–3,000 per kW-year** against **about $14,700 per kW-year** for power from Starlink-class satellites ([TechCrunch](https://techcrunch.com/2026/02/11/why-the-economics-of-orbital-ai-are-so-brutal)). Starcloud's "20× cheaper" figure compares energy only; once chips are included (about $12–13B for 40 MW), the difference shrinks to about 0.7% ([Blocks & Files](https://www.blocksandfiles.com/architecture/2025/10/23/starcloud-pitches-orbital-datacenters-as-cheaper-cooler-and-cleaner/1597295)). JPL's Slava Turyshev estimates that an orbital system needs about 40 kg/kW, so **launch plus manufacturing must reach $250–1,000/kg** to compete with terrestrial AI data centres costing $10,000–40,000 per kW ([Universe Today](https://universetoday.com/articles/the-physics-wall-facing-orbital-ai-data-centers)). Google's own analysis requires **below $200/kg, which it projects for the mid-2030s,** just to match terrestrial energy costs ([Google Research](https://research.google/blog/exploring-a-space-based-scalable-ai-infrastructure-system-design/)), and Tim Harper estimates **21–78 t per MW** with broad competitiveness only at **$50–150/kg** ([Tim Harper](https://timharper.net/?p=3527)).

Accelerators cost the same wherever they sit, so the orbital premium applies only to the non-chip share. Suppose chips are 50–70% of terrestrial lifetime cost and everything else costs about 3× in orbit. This report then estimates an **all-in cost multiplier of about 1.6–2.0× per unit of compute today**, falling to 1.0–1.3× once launch reaches $200/kg and satellite-bus cost per kg halves.

Physics then sets hard ceilings. Radiators need **0.7–2 km² per GW** ([RCR Wireless/Nandlall](https://www.rcrwireless.com/20260617/analyst-angle/data-center-in-space-five-numbers-nandlall)). Downlink sustains only **13–26 Gbps per ground link** ([Universe Today](https://universetoday.com/articles/the-physics-wall-facing-orbital-ai-data-centers)), and 60–190 ms round-trip latency suits inference rather than frontier training ([TNW](https://thenextweb.com/news/musk-wants-a-million-data-centre-satellites-bezos-wants-51600-scientists-want-to-know-why)). Hardware lasts about five years with no repair, GPUs fail at a few percent a year, and orbital hardware has zero residual value ([RCR Wireless](https://www.rcrwireless.com/20260617/analyst-angle/data-center-in-space-five-numbers-nandlall)). Radiation is less binding than feared: Google's TPU v6e showed memory irregularities from 2 krad but **no hard failures up to 15 krad**, against an expected five-year shielded dose of 750 rad ([Google Research](https://research.google/blog/exploring-a-space-based-scalable-ai-infrastructure-system-design/)). Vish Nandlall estimates that the energy-optimal dawn–dusk sun-synchronous band holds **about 1 GW at moderate density and about 10 GW at aggressive density**, beyond which satellites pass through eclipse and costs step up ([RCR Wireless](https://www.rcrwireless.com/20260617/analyst-angle/data-center-in-space-five-numbers-nandlall)). A million satellites would take about 16,666 Starship launches, against about 7,000 orbital launches in all of history ([IEEE Spectrum](https://spectrum.ieee.org/orbital-data-center-hype)).

Nandlall's ranked outcomes for the next decade summarise the independent view: tens of MW of commercial orbital compute by the early 2030s is "likely", parity for batch training by 2035 a "toss-up", and a million compute satellites as the default AI substrate "fantasy".

The trajectory below is a **deployment ceiling**. Actual deployment should be endogenous, switched on when the terrestrial power shadow price exceeds about $3,000 per kW-year. That threshold is this report's judgment, set at the top of McCalip's ground-power range. For scale, the IEA puts data centres at **485 TWh in 2025 (about 55 GW average) and about 950 TWh in 2030 (about 108 GW)** ([IEA](https://www.iea.org/reports/key-questions-on-energy-and-ai/executive-summary)). The central orbital path is therefore about 0.1–0.5% of data-centre power in 2030, 1–3% in 2035, and roughly 5–15% of AI compute power in 2050.

| Installed orbital AI compute (GW) | 2028 | 2030 | 2035 | 2040 | 2050 | 2076 |
|---|---|---|---|---|---|---|
| Low | 0.001 | 0.005–0.02 | 0.05–0.2 | 0.2–1 | 1–5 | 5–20 |
| Central | 0.01–0.05 | 0.1–0.5 | 1–5 | 5–20 | 20–80 | 100–400 |
| High (SpaceX plan 3–5 years late, no ASI) | 0.05–0.2 | 0.5–2 | 5–20 | 20–80 | 100–300 | 300–1,000 |
| ASI branch | 0.05–0.2 | 0.5–3 | 10–30 | 30–120 | 150–500 | 500–3,000 |

Three links to the rest of KAIROS matter. First, orbital compute relieves power, land and permitting but **not fab capacity**: it draws on the same accelerator pool and adds replacement demand every five years, with no secondary market. Second, at 20 kg/kW each GW is about 20,000 t of satellites, or 100–200 Starship flights, repeated over every five-year hardware life. Third, at 150–250 kW per satellite each GW adds 4,000–6,700 satellites to the debris count.

Through 2040 the regional split is **US 70–90%, China 10–25%, EU and others under 5%**. China is limited by access to advanced accelerators: its Three-Body and Astro Light units are edge-class, not hyperscale-GPU-class.

### Space solar power stays a firm-power niche until after 2045

NASA's January 2024 assessment of space-based solar power (SBSP) is the most rigorous independent baseline. It modelled two designs for a 2 GW geostationary plant operating from about 2050 and costed them at **$0.61/kWh and $1.59/kWh**, or **12–80× projected terrestrial renewables**. Launch accounts for **71–77% of lifecycle cost**, spread over **2,321–3,960 launches**. No single improvement makes either design competitive. Only a combined case in which every lever turns favourable at once reaches **$0.03–0.08/kWh** ([NASA OTPS](https://www.nasa.gov/wp-content/uploads/2024/01/otps-sbsp-report-final-tagged-approved-1-8-24-tagged-v2.pdf)). John Mankins, an SBSP advocate who led NASA's 1990s study, called the inputs "the worst possible of the worst possible cases" ([SpaceNews](https://spacenews.com/nasa-report-offers-pessimistic-take-on-space-based-solar-power/)). That is why NASA's baseline serves here as the pessimistic anchor and its combined case as the ceiling on optimism.

**Europe.** ESA's 2022 consultant studies said SBSP "could provide competitively-priced electricity" by 2040 ([ESA](https://esa.int/Enabling_Support/Space_Engineering_Technology/SOLARIS/Cost_vs._benefits_studies)). ESA nonetheless **chose not to proceed to a demonstrator**: its SOLARIS programme wound down around August 2024, with the technologies judged too immature ([Euronews](https://www.euronews.com/next/2025/10/29/solar-energy-in-space-reality-or-science-fiction-euronews-tech-talks)). The most useful independent result comes from a 2025 King's College study in *Joule*. Because SBSP delivers firm power, its heliostat design becomes cost-optimal in Europe's 2050 grid at **9–14× PV's annualised capital cost per kW**. If its capital cost falls to NASA's projected **€2,915/kW** (from €41,071/kW in 2020), it displaces up to 80% of wind and solar and cuts total system cost 7–15% ([arXiv](https://arxiv.org/html/2504.05052v2)). The right comparison for SBSP is therefore firm low-carbon power and storage, not raw PV prices.

**United Kingdom.** The UK has the most detailed government-commissioned costing, and its numbers rise as studies get more concrete. Frazer-Nash claimed **about £50/MWh** in 2021 for a 2 GW-class system, with **£16.3bn** of development cost ([CMS](https://cms.law/en/gbr/legal-updates/one-small-step-for-space-based-solar-power)). A 2025/26 study for the energy department (DESNZ), co-authored with the leading UK SBSP company, priced a **31 MW first-of-a-kind (FOAK) system in 2030 at £540/MWh** (range £335–595). That falls to **£122/MWh (£87–129) for nth-of-a-kind (NOAK) plants in 2040** ([DESNZ RAF036](https://assets.publishing.service.gov.uk/media/698f167c7da91680ad7f43ad/SBSP-enabled-pathways-to-net-zero-final-report-raf036-2425.pdf)). In 2026 the advocacy group Space Energy Initiative claimed £30/MWh falling toward £10/MWh ([SmallSat News](https://smallsatnews.com/2026/08/17/space-energy-initiative-calls-for-uk-co-funding-of-orbital-solar-power-demonstrator/)). Actual UK funding so far is a **£1.7M design study** ([Via Satellite](https://satellitetoday.com/space-economy/2025/04/28/space-solar-completes-design-study-for-cassiopeia-satellite)).

**Other programmes.** China has the clearest state roadmap: a **10 kW low-orbit test in 2028, about 10 MW in 2035, and a 2 GW commercial plant in 2050** ([CGTN](https://news.cgtn.com/news/2022-06-22/China-aims-to-construct-first-Space-Solar-Power-Station-in-2028-1b49ktMx5W8/index.html)), and Xidian University's 2026 ground demonstration transferred kilowatts over hundreds of metres ([CGTN](https://news.cgtn.com/news/2026-06-07/Could-a-space-power-bank-really-beam-electricity-to-Earth--1NMVCGlOlmo/share_amp.html)). Japan's 180 kg OHISAMA demonstrator slipped to FY2026; it rides on Space One's rocket, also named **KAIROS** (no relation to this model), whose first three flights failed ([Japan Earth Observer](https://www.japanearthobserver.com/jeo-20-news-roundup-16-sept-2026/)). Its array produces **12 W/kg** ([Japan Space Systems](https://www.jspacesystems.or.jp/jss/wp-content/uploads/2025/11/lecture-3.pdf)), about two orders of magnitude heavier per kW than GW-class designs assume. In the US, demonstrated power beaming remains around a kilowatt, with **800 W over 8.6 km** (DARPA) and **1.1 kW** (Star Catcher) ([The Register](https://www.theregister.com/2025/12/11/spacepower_startup_beam_energy_solar_farms/); [New Atlas](https://newatlas.com/energy/star-catcher-power-beaming-record)), a millionfold short of a GW plant. The telling market signal is that Aetherflux, the best-funded beaming startup, pivoted to solar-powered orbital data centres ([Space.com](https://www.space.com/technology/startup-announces-galactic-brain-project-to-put-ai-data-centers-in-orbit)).

**Physics and benchmarks.** Launch cadence is the binding physical constraint. Only **10–15% of sunlight on the array reaches the grid**. Peak beam density of about **250 W/m²** exceeds the EU's 50 W/m² microwave exposure limit, so receiving antennas (rectennas) need exclusion zones ([ESA FAQ](https://www.esa.int/Enabling_Support/Space_Engineering_Technology/SOLARIS/FAQ_Frequently_Asked_Questions_on_Space-Based_Solar_Power)). A 2 GW plant needs a **4–6 km rectenna**, and GW-class designs assume **about 1–10 kg/kW** ([Heliyon](https://pmc.ncbi.nlm.nih.gov/articles/PMC11064435)). At NASA-like intensity, adding 10 GW a year would need roughly 3,000–10,000 heavy launches a year. Terrestrial competitors keep getting cheaper. Lazard's 2026 figures put US utility PV at **$40–98/MWh**, nuclear at $175–255/MWh and gas peakers at $144–276/MWh ([Utility Dive](https://utilitydive.com/news/renewables-remain-cheapest-lcoe-rising-lazard/825443/)), and NASA projects terrestrial renewables at $20–50/MWh by 2050.

SBSP therefore enters KAIROS as a firm-power option that competes with nuclear in the 2050s in the central case. It should be concentrated where firm winter power is most valuable: China first, then the EU, OAE (UK) and EAA. Its first real orbital output is more likely to be consumed in orbit by compute than beamed down.

| SBSP | Low | Central | High | ASI |
|---|---|---|---|---|
| First quantified orbit-to-ground beaming ≥1 kW | 2030 | 2028 | 2026–27 | 2027–28 |
| First MW-class orbital demo delivering power | 2040+ | 2034–36 | 2030–31 | 2029–30 |
| First grid-connected 100 MW–1 GW plant | 2052–60 | 2045–48 (China first) | 2036–38 | 2034–37 |
| Cumulative GW, 2050 / 2070 | 0–1 / 0–10 | 1–5 / 20–80 | 10–30 / 200–500 | 50–200 / 500–2,000 |
| Cost of new GEO plant ($/MWh), 2040s FOAK | 600–1,600 | 250–500 | 100–150 | 100–150 |
| Cost of new GEO plant ($/MWh), 2050s | 300–600 | 120–200 | 50–80 | 30–80 |
| Cost of new GEO plant ($/MWh), 2060s–70s NOAK | 150–300 | 70–120 | 30–50 | 30–50 |

### The Moon hosts tens of people and hundreds of tonnes of ISRU by 2050

**Artemis.** Artemis II returned from its crewed lunar flyby on **10 April 2026** ([OPB/AP](https://www.opb.org/article/2026/04/10/artemis-ii-astronauts-return-from-moon-with-a-splashdown-to-close-out-a-record-breaking-lunar-voyage)). Artemis III has since been demoted to an **Earth-orbit docking test in late 2027**, with landings now planned on Artemis IV and V in 2028 ([Space.com](https://space.com/space-exploration/artemis/artemis-3-has-been-pushed-to-late-2027-can-nasa-still-land-astronauts-on-the-moon-in-2028)). The Gateway lunar station was "paused" in March 2026 ([The Register](https://www.theregister.com/2026/03/24/goodbye_lunar_gateway_nasa_ditches/)). NASA's new plan costs **about $30B over a decade** and delivers cargo in three phases ([Astronomy.com](https://www.astronomy.com/space-exploration/nasas-30b-plan-to-build-a-moon-base/)):

| Phase | Period | Cargo delivered and goal |
|---|---|---|
| 1 | To 2028 | About 4 t |
| 2 | 2029–2032 | About 60 t, with "continuous human presence by 2032" |
| 3 | 2033–2036 | About 150 t, with first habitats and ISRU |

History argues for discounting these dates. The first-landing target slipped from 2024 to 2028 between 2019 and 2026, about **0.55–0.6 years of slip per calendar year** ([Space.com](https://space.com/space-exploration/artemis/artemis-3-has-been-pushed-to-late-2027-can-nasa-still-land-astronauts-on-the-moon-in-2028)). NASA's Inspector General counted **$93B** of Artemis spending through FY2025 and about **$4.1B per SLS/Orion launch** ([Space.com](https://space.com/nasa-artemis-moon-program-93-billion-2025)). Two earlier US lunar-return programmes were cancelled ([CSIS](https://www.csis.org/analysis/artemis-and-economics-permanent-moonbase)), and only **one of four commercial (CLPS) landers** has fully succeeded ([Planetary Society](https://www.planetary.org/space-missions/clps)). Hence the central dates: a **first US landing in 2029**, a **continuously crewed US outpost in 2036–2040**, and **about a 30% chance** that the US programme reverts to short sorties. Cargo delivery should be modelled at 50–70% of plan through the early 2030s.

**China** holds its dates better, but not perfectly. Its crewed landing uses two Long March 10 launches, and the rocket, the Mengzhou crew capsule and the Lanyue lander have all passed integrated tests toward a target of "before 2030" ([CGTN](https://news.cgtn.com/news/2026-11-01/China-unveils-detailed-two-launch-plan-for-first-manned-moon-landing-1RIAlmmOVgI/share_amp.html)). Chang'e-7, the south-pole water hunt, was scrubbed and is on hold until at least 2027 ([Scientific American](https://scientificamerican.com/article/china-delays-ambitious-change-7-moon-mission-until-2027)). The China-Russia International Lunar Research Station (ILRS) plans a robotic basic station in 2030–2035 and a **lunar nuclear plant by about 2036** ([Space.com](https://www.space.com/astronomy/moon/china-signs-deal-with-russia-to-build-a-power-plant-on-the-moon-potentially-leaving-the-us-in-the-dust)). The central dates are a Chinese crewed landing in 2030 and a continuously crewed Chinese base in 2040–2045.

**Other actors and power.** India targets a crewed landing in **2040** ([Business Today](https://www.businesstoday.in/science/story/crewed-moon-landing-by-2040-gaganyaan-in-2027-isro-outlines-roadmap-for-next-space-frontier-498336-2025-10-15)), which becomes 2042–2045 after typical ISRO slips. Japan is supplying a pressurised rover around 2031 ([Space.com](https://www.space.com/japan-astronauts-moon-rover-artemis-agreement)). US surface-power plans shrank from a 100 kW reactor "by 2030" to a **≥20 kWe** reactor, with small units "as soon as 2030" ([Scientific American](https://www.scientificamerican.com/article/nasa-needs-nuclear-power-for-its-moon-base-heres-the-white-house-plan-to-get-it/)). Industrial ISRU needs MW-class power, so this pushes ISRU later.

**Water and propellant.** Polar ice is estimated at **at least 600 Mt**, a low-end radar figure ([Planetary Society](https://planetary.org/articles/water-on-the-moon-guide)). At 10,000 t a year, fifty years would use under 0.1% of it, so the resource is not the constraint; prospecting, MW-class power and customers are. The ULA-led Kornuta study sized the first commercial plant at **450 t/yr of propellant from 2,450 t/yr of water, with $4B of capital cost and 2.8 MW of power**, assuming fully robotic operations ([Kornuta et al.](https://core.ac.uk/download/162586504.pdf)). NASA's ISRU planners expect **10–50 t/yr initially**, growing to "100s to 1000s of metric tons per year" ([NASA NTRS](https://ntrs.nasa.gov/api/citations/20240008379/downloads/Lunar%20Infrasture%20Based%20On%20ISRU.pdf)).

Cheap launch creates a paradox. ULA's 2016 offer prices for space-made propellant were **$3,000/kg in LEO, $1,000/kg at the Earth–Moon L1 point and $500/kg on the lunar surface** ([Space.com](https://www.space.com/33297-satellite-refueling-business-proposal-ula.html)). Once central Earth-launch prices reach about $250/kg around 2040, lunar propellant loses its LEO market and keeps value only on the surface and in cislunar space.

**Helium-3** is real but a tiny market. It sits at tens of parts per billion, so about **33,000 t of regolith yields 1 kg**, and Earth supplies 22,000–30,000 litres a year ([PostQuantum](https://postquantum.com/quantum-systems-integration/lunar-helium-3-moon-mining/)). Interlune prices at **about $20M/kg**, and Bluefors has agreed to buy up to 10,000 litres a year ([Space.com](https://www.space.com/astronomy/moon/mining-the-moon-can-you-make-money-harvesting-helium-3)). On this report's arithmetic the whole terrestrial shortfall is about **3–5 kg/yr, or $60–110M/yr**. Deuterium–helium-3 fusion would need about 5× the temperatures that deuterium–tritium fusion has reached, so it adds no demand before the 2050s.

**Lunar economy and population.** Lunar economy forecasts are cumulative and mostly government-funded. PwC projects **$127.3B to 2050** ([Business Today Malaysia](https://www.businesstoday.com.my/2026/03/03/pwc-projects-moon-economy-could-reach-us127-billion-by-2050/)) and Deloitte **$343–566B through 2050** ([Deloitte](https://www.deloitte.com/us/en/about/press-room/deloitte-report-lunar-economy-could-generate-up-to-566-billion-in-economic-value-through-2050.html)). Both work out to roughly **$5–24B a year** of overwhelmingly Earth-side procurement rather than lunar output. Apollo cost **$10–12B per astronaut-day** on the surface ([CSIS](https://www.csis.org/analysis/artemis-and-economics-permanent-moonbase)), and a 2026 simulation found six astronauts the best-performing outpost crew ([Space.com](https://www.space.com/astronomy/moon/staffing-the-moon-base-how-many-astronauts-should-live-in-nasas-lunar-outpost)). The central path is therefore about **1–2 people on average in 2035, 6–10 in 2040, 20–40 in 2050 and 100–300 in 2076**. Lunar activity splits about **65–75% to the US-led bloc and 20–30% to China** through 2040.

### Mars remains an expenditure line with a few hundred residents in 2050

SpaceX's Mars dates have receded about **0.6–0.9 years per calendar year** for a decade. In 2016 the company promised crew "as soon as 2024–25" ([Wikipedia ITS](https://en.wikipedia.org/wiki/ITS_launch_vehicle)). In May 2025 it planned 5 ships in 2026, 20 in 2028, crew as soon as 2029 and a self-sustaining city in 20–30 years ([Aerospace America](https://aerospaceamerica.aiaa.org/features/a-closer-look-at-spacexs-mars-plan/)). In February 2026 Musk pivoted to a "self-growing city on the Moon", with the Mars city to begin "in about 5 to 7 years" ([NBC News](https://www.nbcnews.com/science/space/spacex-prioritizes-moon-before-mars-musk-says-rcna258168)). The 2026 window then passed with no Mars launch, and cargo flights are now no earlier than 2028 ([Mars Progress](https://marsprogress.com/launch-windows/)). The IPO filing keeps an undated pay milestone of a **one-million-person colony** ([TechCrunch](https://techcrunch.com/2026/05/20/the-spacex-ipo-filing-has-arrived/)).

Physics sets the pace regardless of ambition. Launch windows open every **779.94 days**: December 2028, February 2031, April 2033, April 2035 ([Mars Progress](https://marsprogress.com/launch-windows/)). Each Mars-bound Starship needs **about 1,200 t of propellant, or about 12 tanker launches plus 1–2 to cover boil-off,** to land about 100 t ([Aerospace America](https://aerospaceamerica.aiaa.org/features/a-closer-look-at-spacexs-mars-plan/)). That is **13–15 Earth launches per 100 t on Mars**, so Musk's one-million-tonne colony would take about 10,000 ship landings. A 500-day surface stay plus transit delivers **about 1 Sv**, roughly a 5% rise in fatal cancer risk ([SwRI](https://www.swri.org/press-release/swri-scientists-publish-first-radiation-measurements-surface-mars)). NASA's MOXIE produced only **122 g of oxygen in 30 months**, while one return ship needs about 600 kW of local propellant production ([Aerospace America](https://aerospaceamerica.aiaa.org/features/a-closer-look-at-spacexs-mars-plan/)).

No government has a funded human Mars programme. Congress cancelled Mars Sample Return in January 2026 ([The Register](https://www.theregister.com/offbeat/2026/01/16/congress-saves-nasa-budget-kills-mars-sample-mission/4882472)). The US is funding precursors instead: the **$2.1B SR-1 Freedom** nuclear-electric demonstrator, helicopters scouting human landing sites (landing 2030) and a Blue Origin telecom relay ([azmth.space](https://azmth.space/mars/missions/humans-to-mars)). China's Tianwen-3 should return samples around 2031, but China has no approved crewed Mars programme ([azmth.space](https://azmth.space/mars/missions/humans-to-mars)).

Settlement economics rest on wide estimates. Minimum population runs from **about 98–110 people** for bare survival with full local industry ([Universe Today](https://www.universetoday.com/146721/the-bare-minimum-number-of-martian-settlers-110/)) to **about 14,000** on demographic grounds ([NBC News](https://www.nbcnews.com/mach/science/how-many-humans-would-it-take-keep-our-species-alive-ncna900151)). NASA's planning values imply **about 3 t of supplies per person-year** without recycling, and about 1.2 t with water and oxygen recycled ([NASA NTRS](https://ntrs.nasa.gov/api/citations/20230013896/downloads/Logistics_BeyondLEO-ASCEND2023-Pres.pdf)). Musk hopes for a ticket under $500k, "maybe even below $100k" ([Tesmanian](https://www.tesmanian.com/blogs/tesmanian-blog/100k-1)), against a skeptic's estimate of **about $683M per seat** derived from Artemis costs ([Easterbrook](https://greggeasterbrook.substack.com/p/mars-is-a-trillion-dollars-away)). The strongest academic case for fast industrial bootstrapping, Metzger's **12 t seed reaching closure in about 20 years**, was modelled for the Moon ([arXiv](https://arxiv.org/abs/1612.03238)), and Mars's exports would be information and software, not mass ([The Space Review](https://thespacereview.com/article/3908/1)). Whether humans can reproduce and develop normally at 0.38 g is unknown, and the soil holds toxic perchlorates ([Undark](https://undark.org/2023/11/10/review-city-on-mars/); [Astronomy](https://www.astronomy.com/space-exploration/salts-on-mars-could-pose-unseen-hazards-to-explorers/)), so population grows by immigration, not births, before about 2050–2060.

The recommended central path puts the **first uncrewed landing in 2031–32** and the **first crewed landing in 2039–41**. Cumulative probability of that first crewed landing is about 12% by 2035, 45% by 2040, 70% by 2045, 80% by 2050 and 90% by 2076. Continuous presence follows from about 2042, and population reaches **about 150 in 2050 and 2,000 in 2076**.

Mars should carry **zero GDP weight** in KAIROS. It belongs as an expenditure line under US (and later Chinese) space spending, plus a flag for technology spillovers into reusable launch, ISRU, closed-loop life support and robotics. Transit to the Moon takes 1–3 days and launch is possible at any time, so the Moon should lead Mars by 5–10 years in every scenario.

### Asteroid metals cannot ease the critical-minerals constraint

All asteroid material ever returned weighs about **127 g**. OSIRIS-REx alone returned **121.6 g for about $1.2B**, roughly **$9.9B/kg** ([The Space Review](https://thespacereview.com/article/4955/1)). The first commercial wave collapsed in 2018–2019, for lack of near-term customers and because investment funds with ten-year lives could not wait ([MIT Technology Review](https://www.technologyreview.com/2019/06/26/134510/asteroid-mining-bubble-burst-history/)). The current leader, AstroForge, has lost both of its prototypes, including Odin in March 2025 ([AstroForge](https://astroforge.com/updates/odint-mission-debrief)), on about $56M of venture capital ([TechCrunch](https://techcrunch.com/2026/09/22/astroforge-is-putting-ai-in-command-of-its-next-spacecraft/)). Its 200 kg DeepSpace-2, designed only to image a metallic asteroid, launches in late 2026 or 2027 ([Payload](https://payloadspace.com/astroforge-completes-its-deepspace-2-spacecraft/)).

Market size is the decisive constraint:

| Metal | 2025 mine output | Approximate value | Concentration |
|---|---|---|---|
| Platinum + palladium | 170 t + 190 t | ~$13B/yr at ~$1,200/oz and ~$1,100/oz | Platinum mainly South Africa, palladium mainly Russia ([USGS](https://pubs.usgs.gov/periodicals/mcs2026/mcs2026-platinum-group.pdf)) |
| Nickel | 3.9 Mt | ~$59B/yr | Indonesia 67% ([USGS](https://pubs.usgs.gov/periodicals/mcs2026/mcs2026-nickel.pdf)) |
| Cobalt | 310 kt | ~$10B/yr | DR Congo 73%, now under export quotas ([USGS](https://pubs.usgs.gov/periodicals/mcs2026/mcs2026-cobalt.pdf)) |

Platinum-group metals (PGM) are the only plausible export, and their market is small. A 2020 techno-economic analysis found platinum mining viable only in "a narrow, unlikely set of market conditions", while water needs about 1,500× less processing throughput and is "much more likely to be profitable" ([Hein et al.](https://arxiv.org/pdf/1810.03836)). An MIT system-dynamics model shows PGM prices falling **82%** once asteroid supply at about $10,000/kg enters, after a brief "gold rush" ([Nachtrieb & Smith](https://arxiv.org/pdf/2607.06806)). "Trillion-dollar asteroid" claims multiply tonnage by spot prices that are set in a market of only about 360 t a year. Bulk metals at $15–35/kg cannot pay for any return trip, and seabed nodules, holding about 4.5 billion t of nickel ([USGS](https://pubs.usgs.gov/periodicals/mcs2026/mcs2026-nickel.pdf)), are a far closer frontier.

Hence the recommendation: **no relief on KAIROS's critical-minerals index before 2045 in any case**. PGM relief comes only after 2050, and only in the High and ASI cases. **Nickel, cobalt and rare earths get no relief from space before 2076.**

On property rights, five national laws (US 2015, Luxembourg 2017, UAE 2019/20, Japan 2021, Italy 2025) grant ownership of extracted resources. Section 10 of the Artemis Accords says extraction is not national appropriation, while the UN space committee (COPUOS) has reached no consensus ([Opinio Juris](https://opiniojuris.org/2025/12/18/redefining-the-rules-for-a-new-generation-of-national-laws-and-agreements-in-commercial-space-mining/)).

In-space manufacturing is a research and demonstration sector, not a production industry. Varda has raised **$598M at a $1.6B valuation**, earns its near-term revenue mainly from government hypersonic testing and targets its first space-made medicine for 2028 ([Fierce Pharma](https://www.fiercepharma.com/pharma/varda-brings-home-251m-series-d-fuel-space-based-drug-manufacturing)). Its 2026 W-8 and W-9 capsules returned hypersonic test payloads ([New Space Economy](https://newspaceeconomy.ca/2026/11/19/varda-w9-koonibba-return-november-2026/?amp=1)), and at about $12M per mission and 10 kg of product, returned material costs about **$1.2M/kg** ([Contrary Research](https://research.contrary.com/reports/varda)). ZBLAN fibre drawn on the ISS shows **at most about 2× lower signal loss**, against the 100× once hoped for ([IEEE Spectrum](https://spectrum.ieee.org/zblan-fiber-optic-cables-iss)), and Space Forge expects its first returned semiconductor crystals, "at best a few kilograms", around 2027 ([IEEE Spectrum](https://spectrum.ieee.org/in-orbit-manufacturing)). The best commercial result so far is knowledge transfer: ISS crystal research helped Merck develop the subcutaneous Keytruda formulation now made on Earth, which the FDA approved in 2025 ([NASA](https://www.nasa.gov/missions/station/iss-research/space-station-research-informs-new-fda-approved-cancer-therapy)). Market forecasts such as **$4.6B (2030) to $62.8B (2040)** are not grounded in observed revenue ([PR Newswire](https://prnewswire.com/news-releases/in-space-manufacturing-market-worth-62-8-billion-by-2040---exclusive-report-by-marketsandmarkets-301982796.html)).

The durable model is "space for R&D and seed crystals, ground for volume". Space resources win only when in-space construction reaches a scale at which launching millions of tonnes from Earth becomes the binding constraint, as with multi-GW orbital compute or space solar. That creates a paradox: the cheaper launch gets, the less space resources are worth, until in-space demand becomes enormous.

## Debris and bloc governance act as rising cost wedges, not walls

The orbital environment is deteriorating faster than most models assume. ESA's 2026 Space Environment Report shows its health index worsening **about tenfold in one year (from about 4 to about 50)**; ESA cut its long-term projection horizon from 200 to 100 years and said active debris removal is now needed ([ESA](https://www.esa.int/Space_Safety/Space_Debris/ESA_Space_Environment_Report_2026)). About **46,250 objects** were tracked and **about 16,000 satellites** were working in mid-2026 ([New Space Economy citing ESA](https://newspaceeconomy.ca/2026/08/22/how-fast-are-space-launch-costs-falling/?noamp=mobile)). The CRASH Clock, the expected time to a collision if all avoidance manoeuvres stopped, fell from **121 days in 2018 to 2.8 days in 2025**. Close approaches under 1 km now happen every 20–44 seconds somewhere in LEO, and Starlink performed 144,404 avoidance manoeuvres in six months, a count that has doubled roughly every six months. Altitudes above about 600–800 km are already past the runaway (Kessler) threshold, and the main Starlink shell at 550 km is inside it too, although such cascades unfold over **decades to centuries** ([arXiv, Thiele et al.](https://arxiv.org/html/2512.09643v2)).

Constellation pressure is building. Starlink had **10,783 satellites in July 2026**, and China has filed with the international regulator (ITU) for **12,992 (Guowang) and up to about 15,000 (Qianfan)** ([KeepTrack](https://keeptrack.space/top-10/10-largest-satellite-constellations)). The FCC has also now approved a million compute satellites with no cap on numbers ([Via Satellite](https://satellitetoday.com/connectivity/2026/11/25/fcc-approves-spacexs-1-million-satellite-orbital-data-center-constellation)).

KAIROS should represent debris in three ways. The first is a **cost wedge on all space activity**. It starts at the OECD estimate of **5–10% of mission cost** for geostationary missions, likely more in LEO ([ESA](https://www.esa.int/Safety_Security/Space_Debris/The_cost_of_space_debris)), and rises toward **10–20% by the 2040s** in conservative runs. It should scale with the active satellite count, including compute satellites at 4,000–6,700 per GW. The second is a **sustainable-capacity constraint** on LEO satellite numbers. The third is a **tail-risk shock** from a major collision cascade, solar storm or anti-satellite (ASAT) event that destroys a slice of LEO assets and raises costs for 5–20 years. This report's judgment is **about 2% a year (range 1–5%)**; no calibrated study of this probability exists. An abrupt "space is closed" scenario belongs only as a stress test, most plausibly triggered by ASAT warfare.

Governance is splitting into two blocs. The Artemis Accords had **76 signatories as of 28 September 2026** ([NASA](https://www.nasa.gov/news-release/nasa-celebrates-as-artemis-accords-surpasses-75-signatories/)). The ILRS has **13–17 member states**, including Russia, Belarus, Pakistan, Venezuela, Egypt, South Africa, Thailand and Senegal; Serbia has joined both blocs ([Wikipedia](https://en.wikipedia.org/wiki/International_Lunar_Research_Station)). Property rights in extracted resources are therefore recognised within each bloc, not globally. The conservative assumption is **no binding global space-resources regime before about 2040**, with "safety zone" practice under Section 11 of the Accords becoming de facto law. National regulators do bind on schedules: Amazon missed its FCC deployment milestone of about 1,600 satellites by July 2026 and sought an extension to 2028 ([KeepTrack](https://keeptrack.space/top-10/10-largest-satellite-constellations)).

By KAIROS region, the US, EU (most members), EAA (Japan, Korea) and OAE sit in the Artemis bloc. CN leads the ILRS, and REU leans ILRS through Russia, Belarus, Kazakhstan and Azerbaijan, although Serbia is in both blocs and Albania has signed the Accords. MENA, SSA, LAM and SEA are split. India's and the Gulf states' status should be checked against NASA's signatory list before coding.

## ASI compresses schedules after 2030 but cannot repeal physics

No source quantifies how AI or ASI would change space economics, so every ASI parameter here is judgment, built on four principles. Hardware already in the pipeline sets near-term schedules, so an ASI arriving around 2027 changes **little before 2030**. After 2030, milestones move **2–5 years earlier**, which is one or two Mars windows. Sectors limited mainly by capital patience and autonomy, such as asteroid mining and lunar bootstrapping, compress by about 10 years. After 2040, scale grows **3–10×** wherever launch mass and power can follow. None of the physical limits in the last column of the table below changes.

The evidence does show where ASI would act. Learning works across launch architectures (21% per doubling), not within them (6–8%). Aerospace Corporation's scenarios show that cutting refurbishment cost from 35% to 20% of vehicle value, and halving vehicle cost, moves Starship from **$233/kg to $67/kg after ten reuses** ([Aerospace Corp](https://csps.aerospace.org/sites/default/files/2026-06/Jones_SuperHeavyLift_FINAL20260614.pdf)). Those are exactly the levers automation would pull. NASA's SBSP sensitivities name the same targets: autonomous assembly, servicing and longer life ([NASA OTPS](https://www.nasa.gov/wp-content/uploads/2024/01/otps-sbsp-report-final-tagged-approved-1-8-24-tagged-v2.pdf)). Lunar ISRU architectures already assume fully robotic operation ([Kornuta et al.](https://core.ac.uk/download/162586504.pdf)), so labour is not the binding constraint there.

| Domain | Where ASI and robotics act | Recommended ASI adjustment | Constraints ASI does not remove |
|---|---|---|---|
| Launch | Refurbishment and operations cost, vehicle cost, cadence, cross-architecture learning | Upmass growth 30–40%/yr in 2028–40; learning rate moves from 21% toward 44%; frontier price ~$70–150/kg by mid-2030s and $10–30/kg by 2050 | Propellant floor ~$6–9/kg; pad, range and licensing throughput; debris |
| Orbital compute | Satellite cost per kg, formation flying, fault-tolerant software, servicing, hotter radiators | Central path 3–5 years earlier after 2030; SpaceX-like 10–100 GW/yr ramps from 2032–35 | Radiator area set by Stefan–Boltzmann; ~10 GW dawn–dusk band; downlink; chip fabs |
| Space solar power | Autonomous assembly, servicing, electric orbit raising, hardware learning | MW demo 2029–30; first GW 2034–37; 50–200 GW by 2050; NOAK cost $30–60/MWh as upper bound only | Heavy-launch cadence; GEO qualification; 10–15% end-to-end efficiency; spectrum; orbital power diverted to compute |
| Moon | Lander reliability (about 50% to 90%), autonomous ISRU, self-maintaining plants | Milestones 2–5 years earlier from 2030; ISRU ×3–10 (2050) and ×10–100 (2076); population ×1.5–3 | MW-class surface power; delivered mass; prospecting; bloc law |
| Mars | Robotic precursors building propellant plants and buried habitats | 1–2 windows earlier; post-2045 population growth ×3–10; import share by value 40–70% by 2076 | 26-month windows; 13–15 launches per 100 t; landing risk; radiation; reproduction at 0.38 g |
| Mining and manufacturing | Processing throughput per kg of spacecraft, autonomy under signal delay, bootstrapping | Milestones about 10 years earlier (5–15); Metzger-style lunar bootstrapping from early 2030s | 1–3-year transits; small PGM market and price collapse; no relief for nickel, cobalt or rare earths |
| Debris | Autonomous avoidance, active debris removal | Hold the cost wedge at Central only if removal scales with satellite count | Collision risk grows with satellite numbers; ASAT conflict |

ASI also changes demand. An AI economy hungry for power pulls orbital compute forward, and ASI-driven GDP growth raises what governments and investors can afford. The binding chain in the ASI branch therefore runs **chip fabs → launch mass → orbital power and thermal limits → debris**, not labour or design talent.

The consolidated ASI column applies these adjustments to the Central case. For an "ASI plus everything goes right" run, the modeler should take whichever of the High and ASI columns gives the earlier date or larger quantity.

## Consolidated parameter set for direct use in KAIROS

All tables in this section share the same conventions. **Low** means slow progress, and worse outcomes in cost and risk rows. **Central** is the conservative median, **High** the optimistic path without ASI, and **ASI** the superintelligence-from-2027 branch, applied to Central as described above. Point values in Table A are approximate midpoints of the ranges in the text, in 2024–25 constant USD unless noted, and "kt" means thousand tonnes. Type tags mark **[I]** independent or official evidence, **[C]** company or advocate claims, and **[J]** this report's judgment or extrapolation.

**Table A: time-series parameters (point values)**

| Parameter | Case | 2030 | 2035 | 2040 | 2050 | 2076 |
|---|---|---|---|---|---|---|
| Average launch price to LEO, all vehicles ($/kg; 2025 = 3,900) [I to 2040, J after] | Low | 2,300 | 1,500 | 1,050 | 550 | 250 |
| | Central | 1,600 | 700 | 300 | 150 | 60 |
| | High | 750 | 300 | 120 | 50 | 20 |
| | ASI | 750 | 150 | 60 | 25 | 15 |
| Frontier heavy-lift price, Starship-class ($/kg; 2026 = 1,400–3,250) [I/J] | Low | 1,500 | 850 | 600 | 400 | 200 |
| | Central | 700 | 400 | 250 | 150 | 60 |
| | High | 400 | 200 | 110 | 45 | 20 |
| | ASI | 400 | 100 | 50 | 20 | 10 |
| Base upmass excluding frontier sectors (kt/yr; 2025 = 2.7) [I to 2035, J after] | Low | 3.9 | 5.6 | 6.8 | 10 | 19 |
| | Central | 5.0 | 9.4 | 14 | 30 | 83 |
| | High / ASI | 7.0 | 18 | 27 | 57 | 160 |
| Implied total upmass incl. orbital compute (kt/yr) [J] | Central | ~8 | ~27 | ~75 | ~190 | ~500 |
| Space economy, Space Foundation definition ($B; 2025 = 686) [J on I base] | Low | 830 | 1,000 | 1,170 | 1,600 | 2,500 |
| | Central | 960 | 1,350 | 1,700 | 2,900 | 7,000 |
| | High | 1,080 | 1,700 | 2,400 | 4,700 | 15,000 |
| | ASI | ≥1,080 | ≥1,700 | ≥2,400 | ≥4,700 | 20,000+ (no evidence base) |
| Government space budgets ($B; 2025 ≈ 139) [J on I base] | Low | 160 | 175 | 185 | 215 | 320 |
| | Central | 175 | 200 | 225 | 290 | 550 |
| | High | 195 | 230 | 275 | 390 | 950 |
| | ASI | ~0.12% of world GDP | ~0.12% | ~0.12% | ~0.12% | ~0.12% |
| Orbital AI compute deployment ceiling (GW installed) [J] | Low | 0.01 | 0.1 | 0.5 | 3 | 10 |
| | Central | 0.3 | 2.5 | 10 | 40 | 150 |
| | High | 1 | 10 | 40 | 150 | 600 |
| | ASI | 1 | 15 | 50 | 300 | 1,000 |
| Orbital ÷ terrestrial all-in cost per unit of compute (×) [J] | Low | 2.0 | 1.6 | 1.45 | 1.25 | 1.1 |
| | Central | 1.8 | 1.3 | 1.1 | 0.9 | 0.9 |
| | High / ASI | 1.3 | 0.9 | 0.8 | 0.7 | 0.7 |
| SBSP grid capacity, cumulative (GW; last column is 2070) [J] | Low | 0 | 0 | 0 | 0.3 | 3 |
| | Central | 0 | 0 | 0.01 | 2 | 40 |
| | High | 0 | 0.15 | 1.5 | 20 | 300 |
| | ASI | 0 | 0.5 | 5 | 100 | 1,000 |
| People on the Moon (annual average) [J] | Low | 0 | 0.5 | 3 | 7 | 40 |
| | Central | 0.05 | 1.5 | 8 | 30 | 150 |
| | High | 0.2 | 6 | 18 | 100 | 1,000 |
| | ASI | 0.3 | 8 | 40 | 250 | 3,000 |
| Lunar water/propellant production (t/yr) [J] | Low | 0 | 0 | 0.5 | 30 | 300 |
| | Central | 0 | 0.5 | 30 | 250 | 2,500 |
| | High | 0 | 30 | 250 | 2,000 | 25,000 |
| | ASI | 0 | 30 | 300 | 2,500 | 100,000 |
| Lunar He-3 returned to Earth (kg/yr) [J] | Low | 0 | 0 | 0 | 0 | 0 |
| | Central | 0 | 0.5 | 2 | 3 | 20 |
| | High / ASI | 0 | 3 | 25 | 200 (only with D-He3 fusion) | 500+ (only with D-He3 fusion) |
| Lunar-related economy, mostly Earth-funded ($B/yr) [J on I] | Low | 5 | 6 | 7 | 9 | 20 |
| | Central | 8 | 12 | 17 | 25 | 75 |
| | High | 12 | 25 | 40 | 70 | 250 |
| | ASI | 13 | 40 | 100 | 250 | 1,000 |
| Mars residents (year-end) [J] | Low | 0 | 0 | 0 | 5 | 50 |
| | Central | 0 | 0 | 5 | 150 | 2,000 |
| | High | 0 | 10 | 250 | 4,500 | 100,000 |
| | ASI | 0 | 20 | 800 | 20,000 | 450,000 |
| Space-mined PGM delivered to Earth (t/yr) [J] | Low | 0 | 0 | 0 | 0.05 | 0.5 |
| | Central | 0 | 0 | 0.05 | 2 | 15 |
| | High | 0.005 | 0.5 | 3 | 20 | 90 |
| | ASI | 0.05 | 0.5 | 5 | 100 | 360 |
| Space resources used in space, all bodies (t/yr) [J] | Low | 0 | 0 | 1 | 40 | 500 |
| | Central | 0 | 1 | 50 | 300 | 10,000 |
| | High | 0 | 50 | 500 | 5,000 | 300,000 |
| | ASI | 1 | 300 | 3,000 | 30,000 | 1,000,000 |
| In-space manufacturing revenue ($B/yr) [J] | Low | 0.2 | 0.35 | 0.5 | 1 | 3 |
| | Central | 1 | 2.5 | 5 | 17 | 70 |
| | High | 4 | 12 | 45 | 100 | 400 |
| | ASI | 5 | 25 | 100 | 500 | 2,000 |
| Active LEO satellites excluding compute (thousand; 2026 ≈ 16) [J] | Low | 22 | 28 | 32 | 38 | 50 |
| | Central | 28 | 45 | 55 | 70 | 100 |
| | High / ASI | 35 | 60 | 80 | 120 | 200 |
| Debris cost wedge (% of mission cost; today 5–10%) [J on I] | Low (worse) | 9 | 12 | 15 | 20 | 25 |
| | Central | 7 | 8 | 10 | 12 | 15 |
| | High (mitigation works) | 6 | 6 | 6 | 6 | 6 |

**Table B: milestone dates** (Low = latest, High = earliest)

| Milestone | Low | Central | High | ASI |
|---|---|---|---|---|
| Starship ship-to-ship propellant transfer at scale (100+ t) | 2030 | 2028 | 2027 | 2027 |
| Starship routine reuse of both stages | 2030 | 2027–29 | 2027 | 2027 |
| Meaningful price competition for SpaceX | after 2032 | 2028–32 | 2028 | 2028–30 |
| Orbital compute ≥1 GW installed | ~2044 | ~2033 | 2030 | 2030 |
| Orbital compute cost parity (multiplier ≤1.0) | after 2060 | ~2042 | ~2034 | ~2033 |
| SBSP first grid-connected 100 MW–1 GW plant | 2052–60 | 2045–48 | 2036–38 | 2034–37 |
| First US crewed lunar landing since 1972 | 2031 | 2029 | 2028 | 2028 |
| First Chinese crewed lunar landing | 2033 | 2030 | 2029 | 2029 |
| Japanese astronaut on the lunar surface | 2035+ | 2031–33 | 2029–30 | 2029–31 |
| Indian crewed lunar landing | after 2050 | 2042–45 | 2040 | 2038–42 |
| First lunar fission reactor operating | 2037+ | 2032–34 | 2030 | 2030–32 |
| US continuously crewed lunar outpost (≥4 crew) | after 2045, or never (~30%) | 2036–40 | 2032–34 | 2032–36 |
| Chinese/ILRS continuously crewed outpost | after 2050 | 2040–45 | 2035–38 | 2036–41 |
| Lunar ISRU water pilot ≥1 t/yr | 2040 | 2035–37 | 2031–32 | 2031–34 |
| Lunar ISRU ≥100 t/yr | 2055+ | 2045–50 | 2038–40 | 2040–45 |
| Lunar He-3 ≥1 kg/yr delivered to Earth | never | 2035–40 | 2031–32 | 2032–36 |
| First Starship launched to Mars | 2033–35 windows | 2031 window | Dec 2028 window | 2028 or 2031 window |
| First uncrewed Mars landing | 2034–36 | 2031–32 | 2029 | 2029–32 |
| First crewed Mars landing (any actor) | 2046+ | 2039–41 | 2034 | 2035–37 |
| First government crewed Mars landing | after 2050 | 2042–45 | 2037 | 2038–41 |
| Continuous human presence on Mars | 2050+ (~10% never by 2076) | ~2042 | 2036 | 2037–40 |
| First commercial asteroid rendezvous | 2030+ | 2027–28 | 2027 | 2027 |
| First commercial asteroid material on Earth (kg-scale) | 2040+ | 2033–38 | 2031–32 | 2030–33 |
| First sustained sales of in-space propellant (lunar or asteroid) | 2050+ | 2035–45 | 2032–35 | 2031–35 |
| First tonne-scale PGM delivery to Earth | after 2070 | 2045–55 | 2038–42 | 2037–42 |
| Space-made drug in an approved product | 2035+ | 2029–32 | 2028 | 2028–30 |
| Binding global space-resources regime | none by 2076 | none before ~2040; bloc recognition only | non-binding UN principles, late 2020s | as Central |

**Table C: structural constants and coupling rules**

| Parameter | Recommended value (range) | Basis [type] |
|---|---|---|
| Launch learning rate per doubling of cumulative payload | 21% (15–21%); ASI moves toward 44% | Terzi and Nicoli: 21.2% all years, 44% post-1989, 6–8% within a rocket family [I] |
| Propellant cost floor for launch | ~$6–9/kg | $0.9M propellant per Starship flight at 100–150 t [C-derived] |
| Starship cost after 10 reuses | $67–233/kg (first flight $733–900/kg) | [Aerospace Corp](https://csps.aerospace.org/sites/default/files/2026-06/Jones_SuperHeavyLift_FINAL20260614.pdf) [I] |
| Regional launch premium (EU, IN, EAA, REU if autarkic) | 3× (2–5×) through the 2030s; 1.5–3× by 2050 | [J] |
| Heavy-launch capacity cap, Central | ~1,000/yr by 2040; ~2,500/yr by 2050 (Low ×0.5, High ×2) | US goal of 1,000+ launches by 2030 [policy]; Musk 10,000/yr [C]; [J] |
| Orbital compute mass intensity | 20 kg/kW (Low 40, High 10) | SpaceX ~10 [C]; Harper 21–78 and Turyshev 34–59 t/MW [I] |
| Compute power per satellite / satellites per GW | 175 kW (100–250) / ~5,700 (4,000–10,000) | Starmind, AI1, Starcloud-3 [C] |
| Orbital hardware life and capacity haircut | 5 years, no repair; 10–25% effective-capacity haircut | [RCR Wireless](https://www.rcrwireless.com/20260617/analyst-angle/data-center-in-space-five-numbers-nandlall) [I]; haircut [J] |
| Dawn–dusk orbit capacity for compute | ~1 GW moderate, ~10 GW aggressive; cost step-up beyond | Nandlall [I]; step-up [J] |
| Radiator area for compute | 0.7–2 km² per GW | Nandlall [I] |
| Activation rule for orbital compute | Add capacity when terrestrial power shadow price > ~$3,000/kW-yr | Ground power $570–3,000 vs ~$14,700/kW-yr in orbit today (McCalip) [I]; threshold [J] |
| Break-even launch price for orbital compute | <$200/kg for energy parity; $50–150/kg for broad parity | Google [C/I]; Harper [I] |
| Gross additions cap for orbital compute, Central | 0.2 GW/yr (2030), 1–3 (2035), 5–10 (2045) | [J] |
| Chip coupling | Same accelerator pool; full replacement about every 5 years; no secondary market | [I]/[J] |
| SBSP end-to-end efficiency | 10–15% | ESA [I] |
| SBSP mass and rectenna land | 1–10 kg/kW for GW designs (demonstrators ~80+ kg/kW); 7–15 km² per GW | Heliyon, JSS, NASA [I] |
| SBSP launches per GW over life | ~1,160 Starship-class (chemical transfer); a few hundred with electric orbit raising and 15-year life | NASA RD1 derived [I] |
| SBSP firm-power value | Cost-optimal at 9–14× PV's annualised capital cost per kW (Europe, 2050) | [Joule/arXiv](https://arxiv.org/html/2504.05052v2) [I] |
| Terrestrial power benchmarks (US 2026, $/MWh) | Utility PV 40–98; nuclear 175–255; gas peaking 144–276; renewables in 2050 20–50 | Lazard, NASA [I] |
| Lunar schedule-slip priors | US 0.55–0.6 years per calendar year, ~30% descoping risk per decade; China 0–0.3 years per year | Artemis record, prior cancellations [J on I] |
| Commercial lunar lander success rate | 25–50%, so deliver 50–70% of planned mass to the early 2030s; ASI raises to ~90% by mid-2030s | CLPS, n=4 [I]; [J] |
| Lunar ISRU power and capital cost | ~6 kW and ~$9M per t/yr of propellant capacity | Kornuta: 2.8 MW and $4B for 450 t/yr [I, 2019] |
| He-3 market ceiling | ~3–5 kg/yr, ~$60–110M/yr | PostQuantum; Interlune price [C] |
| Moon cost per person-year | $2–3B (early 2030s); $0.3–1B (2040s); $30–300M (2060–76) | [J]; Apollo $10–12B per astronaut-day [I] |
| Mars launch windows | Every 779.94 days: Dec 2028, Feb 2031, Apr 2033, Apr 2035, then ~2037, 2039, 2041, 2043, 2046 | NASA via Mars Progress [I] |
| Mars logistics | 13–15 Earth launches per 100 t landed; ~1 Sv per 500-day mission | Aerospace America; SwRI [I] |
| Mars imports per person-year | 3–10 t early; 0.5–2 t at maturity | NASA planning values [I] + [J] |
| Mars cost per person delivered | $100–500M (2035–45); $5–20M (2045–60); $1–5M (2060–76) | [J] |
| Mars cost to sustain per person-year | $20–150M early; $2–10M at 1,000+ residents; $0.3–2M at 10,000+ | [J] |
| Mars import share by value / births / GDP weight | 95–100% to the 2040s, 70–90% by 2076 (ASI 40–70%) / ~0 before 2050–60 / zero | [J] |
| Space-PGM price response | None below 2% supply share; −10% to −40% at 2–10%; converges to space cost above 10% (to −82%) | Hein; Nachtrieb and Smith [I]; [J] |
| Space-PGM marginal cost, first generation | $10,000–100,000/kg | [J]; Nachtrieb uses $10,000 |
| Critical-minerals relief from space | Nil before 2045; PGM only after 2050 (High/ASI); nickel, cobalt and rare earths none to 2076 | [J] |
| Debris tail risk | ~2%/yr (1–5%) major LEO shock; costs elevated for 5–20 years | [J]; no calibrated study exists |
| Kessler cascade | Runaway already above 600–800 km; unfolds over decades to centuries; "space closed" only as a stress test | CRASH Clock [I] |

**Table D: regional allocation (KAIROS region keys)**

| Region | 2025 government space budget ($B) | Orbital compute share to 2040 | SBSP share of 2050 capacity, Central | Lunar activity share to 2040 | Governance bloc |
|---|---|---|---|---|---|
| US | 77–78 | 70–90% | Small for grid (compute first) | Majority of the US-led bloc's 65–75% | Artemis |
| CN | ~20 | 10–25% | 60–70% | 20–30% | ILRS lead |
| EU | ~14–16 | <5% combined with others | Share of the 30–40% outside China | Junior partner | Artemis (most members) |
| EAA | ~8 | <5% combined | Share of non-China remainder | Junior partner (rover, astronaut) | Artemis |
| OAE | ~3–3.5 | <5% combined | Share of non-China remainder (UK) | Junior partner | Artemis |
| REU | ~6.3–6.5 | ~0 | ~0 | <1% (Russia co-leads ILRS) | Mostly ILRS; Serbia in both; Albania Artemis |
| IN | ~1.8 | ~0 | ~0 before 2060 | 1–3%, rising after 2035 | Verify |
| MENA | ~1.3–1.5+ | ~0 | ~0 (buyer only) | Small | Split (Gulf states vs Egypt) |
| LAM | <1 | 0 | ~0 | <1% | Split (Venezuela, Nicaragua in ILRS) |
| SSA | <0.5 | 0 | ~0 | <1% | Split (Côte d'Ivoire Artemis; South Africa, Senegal ILRS) |
| SEA | <1 | 0 | ~0 | <1% | Split (Pakistan, Thailand in ILRS) |

Lunar population splits about 55–65% US-led and 30–40% China (with Russia) through 2050, moving to roughly 50/40 by 2076. Mars activity is essentially all US (SpaceX) through the 2040s, with China's first government crewed landing in 2042–45 in the central case.

**Table E: spending and capital-intensity anchors for the finance block**

| Item | Value | Source [type] |
|---|---|---|
| SpaceX 2025 revenue / net loss / Starlink revenue | >$18B / ~$4.9B / ~$11B | [TechCrunch](https://techcrunch.com/2026/05/20/the-spacex-ipo-filing-has-arrived/) [I] |
| SpaceX reported valuation and raise | $1.75T; ~$75B | [TechCrunch](https://techcrunch.com/2026/05/20/the-spacex-ipo-filing-has-arrived/) [I] |
| Capital cost of a 1 GW orbital data centre | ~$42B (~3× ground); IEEE estimate >$50B | McCalip; TNW [I] |
| Terrestrial AI data-centre capital cost | $10,000–40,000 per kW | Turyshev [I] |
| Launch bill per GW of orbital compute | ~$40B at $2,700–3,000/kg; <$3B at $200/kg | Nandlall [I] |
| SBSP 2 GW lifecycle cost | $276B (RD1) to $434B (RD2), FY22 dollars | NASA [I] |
| UK SBSP programme | £16.3bn development; £440–602M support for the first-of-a-kind | Frazer-Nash; DESNZ [I] |
| NASA lunar base / Exploration / HLS landers | ~$3B/yr ($30B per decade) / $8.5B / $2.8B (FY2027 request) | Astronomy.com; SpacePolicyOnline; Space.com [I] |
| Lunar propellant plant | ~$4B capital cost for 450 t/yr; ~$2.4B/yr revenue | Kornuta [I, 2019] |
| Earth spending on Mars ($B/yr), Low / Central / High | 2026–30: 2–4 / 3–6 / 8–12; 2031–40: 3–6 / 8–20 / 30–60; 2041–50: 3–8 / 15–40 / 60–150; 2051–76: 3–10 / 20–60 / 100–400 | [J]; SpaceX Starship R&D $3.0B (2025) and SR-1 $2.1B [I] |
| Asteroid-mining private equity, 2012–26 | ≤~$150M in total | [J, summed from reported raises] |
| Varda / Starcloud valuations | $1.6B ($598M raised) / $2.3B | Fierce Pharma; SiliconANGLE [I] |
| Orbital Chenguang (China) bank credit lines | 57.7B yuan (~$8.4B), not deployable capital | [TechRepublic](https://www.techrepublic.com/article/news-china-orbital-data-centers-apac) [I] |

## Conclusion

KAIROS should treat space as a launch-mass economy with Wright's-law feedback, and orbital compute as the engine that could turn it from a 0.6%-of-GDP sector into something that moves macro outcomes. That engine connects to the two AI constraints KAIROS already models, in opposite directions. It relieves the terrestrial power and permitting bottleneck, but only once the power shadow price nears $3,000 per kW-year. It tightens the chip bottleneck, because orbital hardware has no secondary market and is replaced every five years. Every other frontier is small through 2050 even when it goes well. Space solar competes with nuclear rather than PV and is likely to power compute in orbit before it powers a grid. The Moon is a government outpost whose ISRU value shrinks as Earth launch gets cheaper. Mars is a spending line and a capital-market narrative. Asteroid mining cannot touch nickel, cobalt or rare earths, so terrestrial, seabed, recycling and substitution levers must carry the critical-minerals block alone. ASI's main effect on space runs through compute demand and faster launch learning, which moves the binding constraints toward fabs, launch infrastructure and debris rather than removing them.

Scenario weights should be updated against a short list of verifiable checkpoints. In 2027 these are Starship propellant transfer, the first AI1/Starmind launches, Starcloud-2, the Artemis III docking test and New Glenn's return to flight. In 2028 they are China's 10 kW low-orbit space-solar test and the Artemis IV landing attempt. In December 2028, the test is whether any cargo Starship departs for Mars. In 2033 and 2035, Starmind's FCC deployment milestones fall due. Slips at the 2027 and 2028 checkpoints should push runs toward the Low column, while on-time delivery on three or more of them justifies moving the central path toward High.
