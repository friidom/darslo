---
id: econ-unemployment-inflation
title: 'Unemployment and inflation'
examStatus: unverified
estMinutes: 30
summary:
  en: 'The labor force is employment plus unemployment (people with no job who are actively looking). Unemployment rate = unemployed / labor force × 100; participation rate = labor force / population aged 16+ × 100. The rate can overstate (people still searching despite an offer) or understate (discouraged and marginally attached workers, the underemployed). Frictional unemployment comes from job search; structural unemployment from more job seekers than jobs at the current wage (minimum wage, unions, efficiency wages, side effects of policy). Natural rate = frictional + structural; actual = natural + cyclical. Real wage = nominal wage / price index × 100; real interest rate = nominal − inflation. Inflation imposes shoe-leather, menu and unit-of-account costs; unexpected inflation helps borrowers and hurts lenders; disinflation is costly.'
  ru: 'Рабочая сила — занятые плюс безработные (люди без работы, которые активно её ищут). Уровень безработицы = безработные / рабочая сила × 100; уровень участия = рабочая сила / население 16+ × 100. Показатель может завышать (ищущие работу, несмотря на предложение) или занижать (отчаявшиеся и частично связанные работники, неполная занятость). Фрикционная безработица — от поиска работы; структурная — когда ищущих больше, чем рабочих мест при текущей зарплате (минимальная зарплата, профсоюзы, эффективная зарплата, побочные эффекты политики). Естественный уровень = фрикционная + структурная; фактический = естественный + циклическая. Реальная зарплата = номинальная / индекс цен × 100; реальная ставка = номинальная − инфляция. Инфляция создаёт издержки «стоптанных башмаков», меню и единицы счёта; неожиданная инфляция выгодна заёмщикам и невыгодна кредиторам; дезинфляция дорого обходится.'
  uz: 'Ishchi kuchi — band boʻlganlar va ishsizlar (ishi yoʻq, lekin faol ish qidirayotganlar) yigʻindisi. Ishsizlik darajasi = ishsizlar / ishchi kuchi × 100; ishtirok darajasi = ishchi kuchi / 16 yosh va undan katta aholi × 100. Koʻrsatkich oshirib (taklif olgan boʻlsa ham qidirishda davom etayotganlar) yoki kamaytirib (umidsizlangan va qisman bogʻlangan ishchilar, toʻliq boʻlmagan bandlik) koʻrsatishi mumkin. Friksion ishsizlik ish qidirishdan kelib chiqadi; tarkibiy ishsizlik joriy ish haqida ish qidiruvchilar ish oʻrinlaridan koʻp boʻlganda yuzaga keladi (eng kam ish haqi, kasaba uyushmalari, samaradorlik ish haqi, siyosatning yon taʼsirlari). Tabiiy daraja = friksion + tarkibiy; haqiqiy = tabiiy + siklik. Real ish haqi = nominal ish haqi / narx indeksi × 100; real foiz stavkasi = nominal − inflyatsiya. Inflyatsiya «poyabzal eskirishi», menyu va hisob birligi xarajatlarini keltirib chiqaradi; kutilmagan inflyatsiya qarz oluvchilarga foydali, qarz beruvchilarga zararli; dezinflyatsiya qimmatga tushadi.'
terms: [employment, unemployment, labor-force, labor-force-participation-rate, unemployment-rate, discouraged-workers, marginally-attached-workers, underemployment, job-search, frictional-unemployment, structural-unemployment, minimum-wage, efficiency-wages, natural-rate-of-unemployment, cyclical-unemployment, real-wage, shoe-leather-costs, menu-costs, unit-of-account-costs, nominal-interest-rate, real-interest-rate, disinflation]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:d6622a7b08fe5f500b1a8e828f2404d615003e434932b39edd1b6d215c632bbe'
    pages: '1-35'
    note: 'Week 12 slides "Unemployment and Inflation" (based on Chapter 12 of the textbook). Charts on slides 11, 16, 17 and 30 were read from their pictures.'
resources:
  - { title: 'How the Government Measures Unemployment', url: 'https://www.bls.gov/cps/cps_htgm.htm', kind: 'article', author: 'U.S. Bureau of Labor Statistics' }
  - { title: 'World Bank: Unemployment, total (% of labor force)', url: 'https://data.worldbank.org/indicator/SL.UEM.TOTL.ZS', kind: 'interactive', author: 'World Bank' }
---

## Why it matters for the exam

These are the week 12 slides. The syllabus lists week 12 as "determination of economic growth", but the lecture deck covers **unemployment and inflation**. The format and scope of the final are **not announced**. Expect to compute an unemployment rate and a participation rate, to classify a person (employed, unemployed, not in the labor force) or a kind of unemployment, to split actual unemployment into natural and cyclical parts, and to compute a real wage and a real interest rate.

> [!NOTE]
> The deck's list of topics ends with "the relationship between unemployment and inflation — the Phillips curve", but no slide in the deck explains the Phillips curve. This lesson does not teach it; ask the instructor whether it is in the final.

## Who is in the labor force

- [Employment](term:employment): the number of people currently employed, full time or part time.
- [Unemployment](term:unemployment): the number of people who are **actively looking for work** but are not employed.
- The [labor force](term:labor-force) = employment + unemployment.

$$
\text{unemployment rate} = \frac{\text{unemployed}}{\text{employed} + \text{unemployed}} \times 100
$$

$$
\text{participation rate} = \frac{\text{labor force}}{\text{population aged 16+}} \times 100
$$

```mermaid Who is counted where (slides 4–7): only the labor force enters the unemployment rate
flowchart TD
  P["Population aged 16 or older"] --> LF["Labor force"]
  P --> NLF["Not in the labor force"]
  LF --> E["Employed<br/>full or part time,<br/>including the underemployed"]
  LF --> U["Unemployed<br/>no job, actively looking"]
  NLF --> D["Discouraged workers<br/>gave up looking"]
  NLF --> M["Marginally attached workers<br/>looked recently, not now"]
  NLF --> O["Everyone else<br/>not looking for work"]
  classDef lf fill:#dcebf8,stroke:#1d5fb8,color:#173b70
  class LF,E,U lf
```

Worked example (new numbers): population aged 16+ = 250 million, employed = 150 million, unemployed = 10 million. Labor force = 160 million; [unemployment rate](term:unemployment-rate) = 10 / 160 × 100 = **6.25%**; [participation rate](term:labor-force-participation-rate) = 160 / 250 × 100 = **64%**.

```question q-econ-unemployment-inflation-001
```

## Why the unemployment rate can mislead

| it can **overstate** unemployment | it can **understate** unemployment |
| --- | --- |
| it counts as unemployed people who keep searching even though they were offered a job (frictionally unemployed) | it leaves out [discouraged workers](term:discouraged-workers): able to work, but gave up looking because of the job market |
| | it leaves out [marginally attached workers](term:marginally-attached-workers): want a job and looked recently, but are not looking now |
| | it counts the [underemployed](term:underemployment) (part time because they cannot find full-time jobs) as employed |

The rate also differs across groups and places: in July 2007 Montana's rate was 2.7% (booming oil business, aging population shrinking the labor force), while Michigan had the highest rate in the nation, 7.2%, after layoffs by auto manufacturers.

```question q-econ-unemployment-inflation-003
```

```question q-econ-unemployment-inflation-004
```

## Unemployment and growth

The unemployment rate moves with the business cycle (slides 10–11). It generally **falls** when real GDP grows faster than average (about 3.4% a year in the U.S., 1949–2007) and **rises** when growth is below average; it jumps in recessions.

```question q-econ-unemployment-inflation-012
```

## Frictional and structural unemployment

- [Job search](term:job-search): the time workers spend looking for a job. [Frictional unemployment](term:frictional-unemployment) is the unemployment it causes. Job creation and destruction and people leaving jobs voluntarily keep some of it present all the time, even when jobs are plentiful. On the slide's chart, 45% of the unemployed had been out of work for less than 5 weeks, 32% for 5–14 weeks, 12% for 15–26 weeks and only 11% for 27 weeks or more: most unemployment spells are short.
- [Structural unemployment](term:structural-unemployment): more people seek jobs in a labor market than there are jobs **at the current wage**. Causes on the slides:
  - a [minimum wage](term:minimum-wage), a government-mandated floor on the price of labor (the U.S. minimum was \$5.15 an hour in 2005);
  - **unions**, which bargain collectively and can win wages above the market level;
  - [efficiency wages](term:efficiency-wages), set by employers above the equilibrium wage as an incentive for better performance;
  - side effects of **government policies** meant to help workers who lose their jobs.
- The slides also list mismatches: people cannot afford training or relocation, choose to stay near family, skills made obsolete by technology, jobs moved to low-wage countries by globalization and free trade, political change such as the collapse of the Soviet Union. Eastern Germany after reunification is the slides' example: workers were much less productive than in the west, and unemployment was still above 16% in 2008.

**The minimum wage (slide 17).** Without it the labor market clears at E. A minimum wage above the equilibrium wage makes the quantity of labor supplied exceed the quantity demanded; the surplus is structural unemployment. Example with new numbers: demand $Q_D = 100 - 5W$, supply $Q_S = 5W$ (thousand workers). Equilibrium: $W = 10$, $Q = 50$. A minimum wage of 14 gives $Q_D = 30$ and $Q_S = 70$: **40 thousand** structurally unemployed.

```mermaid A labor market with a minimum wage of 14 (example numbers): the falling line is labor demand, the rising line labor supply, the flat line the minimum wage. They cross the minimum wage at 30 and 70; the gap is structural unemployment
xychart-beta
  x-axis "quantity of labor (thousand)" [10, 20, 30, 40, 50, 60, 70, 80, 90]
  y-axis "wage" 0 --> 20
  line [18, 16, 14, 12, 10, 8, 6, 4, 2]
  line [2, 4, 6, 8, 10, 12, 14, 16, 18]
  line [14, 14, 14, 14, 14, 14, 14, 14, 14]
```

```question q-econ-unemployment-inflation-005
```

```question q-econ-unemployment-inflation-007
```

## The natural rate of unemployment

The [natural rate of unemployment](term:natural-rate-of-unemployment) is the normal rate around which the actual rate fluctuates. [Cyclical unemployment](term:cyclical-unemployment) is the deviation of the actual rate from the natural rate.

$$
\text{natural} = \text{frictional} + \text{structural}
$$

$$
\text{actual} = \text{natural} + \text{cyclical}
$$

```mermaid The parts of unemployment (slide 21)
flowchart LR
  FR["Frictional<br/>job search"] --> N["Natural rate"]
  ST["Structural<br/>more job seekers than jobs<br/>at the current wage"] --> N
  N --> A["Actual unemployment rate"]
  CY["Cyclical<br/>the business cycle"] --> A
```

Worked example (new numbers): frictional 2%, structural 3%, actual 7% → natural rate 5%, cyclical unemployment 2%. In a boom the actual rate can fall below the natural rate (cyclical unemployment is negative).

The natural rate **changes over time**. The U.S. Congressional Budget Office estimate fell from 6.2% to 4.8% after 1980, partly because of the changing makeup of the labor force; the slides add that the rise of the prison population (from 0.5% to 1.5% of the labor force, 1980–2007) may have cut about 0.2 percentage points.

```question q-econ-unemployment-inflation-006
```

## Inflation, the real wage and the costs of inflation

The [real wage](term:real-wage) is the wage rate divided by the price level. The slides' table (slide 26), price index 2010 = 100:

| year | price index (1) | inflation rate % (2) | nominal wage \$/h (3) | real wage \$/h (4) |
| --- | --- | --- | --- | --- |
| 2010 | 100 | | 25.00 | 25.00 |
| 2011 | 103 | 3.00 | 30.00 | 29.13 |
| 2012 | 107 | 3.88 | 37.00 | 34.58 |
| 2013 | 110 | 2.80 | 40.00 | 36.36 |
| 2014 | 115 | 4.55 | 42.00 | 36.52 |
| 2015 | 120 | 4.35 | 45.00 | 37.50 |

Here $(2) = \left(\dfrac{(1)_t}{(1)_{t-1}} - 1\right) \times 100$ and $(4) = \dfrac{(3)_t}{(1)_t} \times 100$.

Inflation does **not** make everyone poorer just by raising prices: wages and incomes adjust, so real wages and real income need not fall. But high inflation has real costs:

| cost | what it is |
| --- | --- |
| [shoe-leather costs](term:shoe-leather-costs) | the extra cost of transactions: time and effort spent moving money around so it does not lose value |
| [menu costs](term:menu-costs) | the real cost of changing listed prices, now every day or even every hour |
| [unit-of-account costs](term:unit-of-account-costs) | money becomes a less reliable unit of measurement, so plans and contracts in money terms get harder |

Israel in the mid-1980s is the slides' example: no war and a stable government, but policy errors led to very high inflation. People spent a lot of time moving money between bank accounts, restaurant menus often listed no prices, and decisions were hard because prices changed so often.

```question q-econ-unemployment-inflation-008
```

```question q-econ-unemployment-inflation-011
```

## Winners and losers, and the cost of disinflation

The [nominal interest rate](term:nominal-interest-rate) is written in money terms; the [real interest rate](term:real-interest-rate) = nominal rate − inflation rate. Loans fix a nominal rate in advance, so **unexpected** inflation moves wealth:

- inflation **higher** than expected: good for **borrowers**, bad for **lenders**;
- inflation **lower** than expected: good for lenders, bad for borrowers.

Example (new numbers): a loan at 8% with 3% inflation expected, so an expected real rate of 5%. If inflation turns out to be 6%, the real rate is only 2%: the borrower gains and the lender loses.

[Disinflation](term:disinflation), bringing the inflation rate down, is very costly. On the slides' chart (U.S., 1978–1988), inflation fell from about 14% in 1980 to about 4% by 1983, while unemployment rose from about 6% to close to 11% in 1982–83. So policy makers try to keep inflation stable and to stop it from getting high in the first place.

```question q-econ-unemployment-inflation-009
```

```question q-econ-unemployment-inflation-010
```

## Key points

- Labor force = employed + unemployed (actively looking). Unemployment rate = unemployed / labor force × 100; participation rate = labor force / population 16+ × 100.
- The rate leaves out discouraged and marginally attached workers and counts the underemployed as employed.
- Unemployment falls when real GDP grows faster than average and rises when it grows slower.
- Frictional (job search) + structural (wage above the market-clearing level) = natural rate; actual = natural + cyclical.
- Real wage = nominal wage / price index × 100; real interest rate = nominal − inflation.
- Costs of inflation: shoe-leather, menu, unit-of-account. Unexpected inflation helps borrowers and hurts lenders. Disinflation is costly.
