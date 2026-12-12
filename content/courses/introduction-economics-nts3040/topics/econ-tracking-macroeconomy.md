---
id: econ-tracking-macroeconomy
title: 'Tracking the macroeconomy: GDP, real and nominal GDP, price indexes'
examStatus: unverified
estMinutes: 30
summary:
  en: 'The national accounts track the flows of money between households, firms, the government and the rest of the world. GDP is the value of all final goods and services produced in a year; intermediate goods are left out so nothing is counted twice. It can be found three ways that give the same number: the sum of value added, spending on final goods (GDP = C + I + G + X − M) or the income paid to factors. Nominal GDP uses current prices, real GDP uses base-year prices; growth must be measured with real GDP. A price index is the cost of a market basket divided by its base-year cost, times 100; the inflation rate is its yearly percentage change (CPI, PPI, GDP deflator = nominal / real × 100).'
  ru: 'Национальные счета отслеживают потоки денег между домохозяйствами, фирмами, государством и остальным миром. ВВП — стоимость всех конечных товаров и услуг, произведённых за год; промежуточные товары не учитываются, чтобы ничего не посчитать дважды. Его можно найти тремя способами с одинаковым результатом: сумма добавленной стоимости, расходы на конечные товары (ВВП = C + I + G + X − M) или доходы факторов производства. Номинальный ВВП считается в текущих ценах, реальный — в ценах базового года; рост измеряют по реальному ВВП. Индекс цен — стоимость корзины, делённая на её стоимость в базовом году, × 100; темп инфляции — его годовое изменение в процентах (CPI, PPI, дефлятор ВВП = номинальный / реальный × 100).'
  uz: 'Milliy hisoblar uy xoʻjaliklari, firmalar, davlat va dunyoning qolgan qismi oʻrtasidagi pul oqimlarini kuzatadi. YaIM — bir yilda ishlab chiqarilgan barcha yakuniy tovar va xizmatlar qiymati; hech narsa ikki marta hisoblanmasligi uchun oraliq tovarlar kiritilmaydi. Uni bir xil natija beradigan uch usulda topish mumkin: qoʻshilgan qiymatlar yigʻindisi, yakuniy tovarlarga xarajatlar (YaIM = C + I + G + X − M) yoki ishlab chiqarish omillariga toʻlangan daromadlar. Nominal YaIM joriy narxlarda, real YaIM bazaviy yil narxlarida hisoblanadi; oʻsish real YaIM bilan oʻlchanadi. Narx indeksi — savat qiymatini uning bazaviy yildagi qiymatiga boʻlib, 100 ga koʻpaytirilgani; inflyatsiya darajasi — uning yillik foiz oʻzgarishi (CPI, PPI, YaIM deflyatori = nominal / real × 100).'
terms: [national-accounts, gross-domestic-product, final-goods, intermediate-goods, value-added, disposable-income, private-savings, investment-spending, inventories, aggregate-spending, nominal-gdp, real-gdp, chained-dollars, gdp-per-capita, aggregate-price-level, market-basket, price-index, inflation-rate, consumer-price-index, producer-price-index, gdp-deflator, indexing]
origin: ai-assisted
review:
  status: draft
  reviewer: null
  reviewedAt: null
sources:
  - sourceId: 'sha256:781b27a6606cfdda7577a0091a3d70e5a568520b64dfa597a9f797b4fb16f036'
    pages: '1-39'
    note: 'Week 11-2 slides "Tracking the Macroeconomy" (based on Chapter 11 of the textbook). The table on slide 16 was read from its picture; the pictures on slides 4 and 30 could not be read.'
  - sourceId: 'sha256:4306800a8ef79a2ee27e964567ac0a14e3a8bd6bb21f59c251115ff7ee3ff384'
    pages: '1'
    note: 'Syllabus: weeks 10–11 (national income, GDP; Y = C + I + G + (X − M))'
resources:
  - { title: 'World Bank: GDP (current US$) by country', url: 'https://data.worldbank.org/indicator/NY.GDP.MKTP.CD', kind: 'interactive', author: 'World Bank' }
  - { title: 'Gross Domestic Product', url: 'https://www.bea.gov/data/gdp/gross-domestic-product', kind: 'article', author: 'U.S. Bureau of Economic Analysis' }
  - { title: 'Consumer Price Index', url: 'https://www.bls.gov/cpi/', kind: 'article', author: 'U.S. Bureau of Labor Statistics' }
---

## Why it matters for the exam

These are the week 11-2 slides; the syllabus plans GDP for week 10 and $Y = C + I + G + (X - M)$ for week 11. The format and scope of the final are **not announced**; the syllabus puts weeks 9–14 on macroeconomics. Expect to decide what is in or out of GDP, to compute GDP from value added or from spending, to compute real and nominal GDP from a price–quantity table, and to compute a price index, an inflation rate and the GDP deflator.

The slides open with World Bank tables (2015): the United States (\$17,947 billion), China (\$10,866 billion) and Japan (\$4,123 billion) have the largest GDP; Uzbekistan is 62nd with \$66.7 billion. By **GDP per capita** Luxembourg leads (\$101,450) and Uzbekistan is 126th (\$2,132). A big economy is not the same as a rich one.

## The national accounts

Almost every country calculates the [national accounts](term:national-accounts) (national income and product accounts, NIPA): they keep track of the flows of money between the parts of the economy.

```mermaid The expanded circular flow (slide 9): money flows between households, firms, the government and the rest of the world
flowchart TB
  H["Households"]
  F["Firms"]
  G["Government"]
  FAC["Factor markets"]
  GS["Markets for goods<br/>and services"]
  FIN["Financial markets"]
  W["Rest of the world"]
  F -- "wages, profit,<br/>interest, rent" --> FAC
  FAC -- "wages, profit,<br/>interest, rent" --> H
  H -- "consumer<br/>spending" --> GS
  GS -- "GDP" --> F
  H -- "taxes" --> G
  G -- "government<br/>transfers" --> H
  G -- "government<br/>purchases" --> GS
  H -- "private<br/>savings" --> FIN
  FIN -- "government<br/>borrowing" --> G
  FIN -- "borrowing and stock<br/>issues by firms" --> F
  W -- "foreign lending and<br/>purchases of stock" --> FIN
  FIN -- "foreign borrowing and<br/>sales of stock" --> W
  W -- "exports" --> GS
  GS -- "imports" --> W
```

- **Income.** Households earn income in the factor markets: wages, interest on bonds (a bond is an IOU that pays interest), dividends on stocks (a stock is a share in the ownership of a company) and rent on land. They also receive **government transfers**.
- [Disposable income](term:disposable-income) = total household income − taxes. It is spent on consumption or saved.
- [Private savings](term:private-savings) = disposable income − consumer spending. The **financial markets** (banks, stocks, bonds) channel private savings and foreign lending into investment spending, government borrowing and foreign borrowing.
- **Government purchases** (G) are paid for by taxes and by government borrowing. **Exports** (X) bring money in from the rest of the world; **imports** (M) send money out.
- [Investment spending](term:investment-spending) (I) is spending on productive physical capital (machinery, construction of structures) and on changes to [inventories](term:inventories), the stocks of goods and raw materials firms hold.
- [Final goods and services](term:final-goods) are sold to the end user. [Intermediate goods and services](term:intermediate-goods) are bought by one firm from another as inputs.

## GDP and the three ways to calculate it

[Gross domestic product](term:gross-domestic-product) (GDP) is the total value of all **final** goods and services produced in the economy during a given year. It does **not** include intermediate goods. It equals [aggregate spending](term:aggregate-spending) on domestically produced final goods and services:

$$
\text{GDP} = C + I + G + X - M
$$

Three ways give the same number:

1. Add up the [value added](term:value-added) of all producers (value of sales − cost of intermediate goods).
2. Add up all spending on domestically produced final goods and services: $C + I + G + X - M$.
3. Add up all income paid to the factors of production (wages, interest, rent, profit).

The slides' example (slide 16): ore → steel → one car.

| | American Ore | American Steel | American Motors | total factor income |
| --- | --- | --- | --- | --- |
| value of sales | \$4,200 (ore) | \$9,000 (steel) | \$21,500 (car) | |
| intermediate goods | 0 | 4,200 (iron ore) | 9,000 (steel) | |
| wages | 2,000 | 3,700 | 10,000 | 15,700 |
| interest | 1,000 | 600 | 1,000 | 2,600 |
| rent | 200 | 300 | 500 | 1,000 |
| profit | 1,000 | 200 | 1,000 | 2,200 |
| **value added** | **4,200** | **4,800** | **12,500** | |

```mermaid-steps One car, three ways to count it (numbers from the slide 16 table)
flowchart LR
  ore["American Ore<br/>sales $4,200"] -- "iron ore $4,200" --> steel["American Steel<br/>sales $9,000"]
  steel -- "steel $9,000" --> motors["American Motors<br/>sales $21,500"]
  motors -- "car $21,500" --> buyer(["final buyer"])
%% step: 1. Value added = sales − intermediate goods: 4,200 − 0 = 4,200; 9,000 − 4,200 = 4,800; 21,500 − 9,000 = 12,500. Sum: 21,500.
  class ore,steel,motors now
%% step: 2. Spending on final goods: only the car is final, so 21,500. Adding up all sales (4,200 + 9,000 + 21,500 = 34,700) would count the ore and the steel twice.
  class motors,buyer now
%% step: 3. Factor income: wages 15,700 + interest 2,600 + rent 1,000 + profit 2,200 = 21,500. All three ways agree.
  class ore,steel,motors open
```

> [!NOTE]
> The national accounts were born in the Great Depression, when officials had only scattered statistics (freight car loadings, stock prices). Simon Kuznets (the slide writes "Kuznet") presented the first national income accounts to Congress in 1937; the U.S. began issuing GDP and GNP estimates in 1942, during World War II.

```question q-econ-tracking-macroeconomy-002
```

```question q-econ-tracking-macroeconomy-004
```

## What is in GDP and what is out

| included | not included |
| --- | --- |
| domestically produced final goods and services | intermediate goods and services, inputs |
| new construction of structures | used goods |
| changes to inventories | household work |
| | financial assets like stocks and bonds |
| | foreign-produced goods and services |

**Our imputed lives (slide 17).** Unpaid household work is not in GDP. But GDP does include an *imputed* value for **owner-occupied housing**: statisticians estimate the rent you would pay for the home you own. So if you buy the home you were renting, GDP does not go down.

The slides' chart of U.S. GDP by spending: consumer spending 70.3%, investment spending 15.4%, government purchases 19.4%, net exports −5.1%. C + I + G = \$14,515 billion and X − M = −\$708 billion, so GDP ≈ \$13,807 billion. Net exports are negative because the U.S. imports more than it exports.

```question q-econ-tracking-macroeconomy-001
```

## Real GDP and nominal GDP

- [Nominal GDP](term:nominal-gdp): this year's output at **this year's** prices.
- [Real GDP](term:real-gdp): this year's output at the prices of a selected **base year**. Only quantities change, so real GDP measures growth of output.

The slides' example (slide 22): an economy with apples and computers.

| | 2014 price | 2014 quantity | 2015 price | 2015 quantity |
| --- | --- | --- | --- | --- |
| apples | 5 | 100 | 6 | 110 |
| computers | 1,000 | 50 | 1,100 | 60 |

| | 2014 | 2015 |
| --- | --- | --- |
| nominal GDP | 5·100 + 1,000·50 = **50,500** | 6·110 + 1,100·60 = **66,660** |
| real GDP in 2014 prices | 50,500 | 5·110 + 1,000·60 = **60,550** |
| real GDP in 2015 prices | 6·100 + 1,100·50 = **55,600** | 66,660 |

Nominal GDP grew 66,660 / 50,500 − 1 ≈ 32%, but real GDP grew only about 19.9% (in 2014 prices 60,550 / 50,500, in 2015 prices 66,660 / 55,600). The rest of nominal growth is higher prices. [Chained dollars](term:chained-dollars) average the growth rate measured with the early base year and the one measured with the late base year; U.S. real GDP is reported this way.

> [!TIP]
> In the base year real GDP = nominal GDP. **Analysis of growth must use real GDP.** [GDP per capita](term:gdp-per-capita) (GDP ÷ population) is average output per person, but it is not by itself an appropriate policy goal: money matters less as you get richer, and money is not everything.

**Miracle in Venezuela? (slides 26–27)** Between 1997 and 2007 Venezuela's nominal GDP grew by about 28% a year, faster than China's. It was not a miracle: real GDP grew far more slowly. The country was suffering from very high inflation.

```question q-econ-tracking-macroeconomy-005
```

```question q-econ-tracking-macroeconomy-007
```

## Price indexes and the inflation rate

The [aggregate price level](term:aggregate-price-level) is the overall level of prices. To measure it, economists price a [market basket](term:market-basket):

$$
\text{price index}_t = \frac{\text{cost of the basket in year } t}{\text{cost of the basket in the base year}} \times 100
$$

$$
\text{inflation rate} = \frac{\text{index}_t - \text{index}_{t-1}}{\text{index}_{t-1}} \times 100
$$

| index | what it prices |
| --- | --- |
| [CPI](term:consumer-price-index) | the market basket of a typical urban family; the most common measure, used for the official [inflation rate](term:inflation-rate) |
| [PPI](term:producer-price-index) | goods and services purchased by firms |
| [GDP deflator](term:gdp-deflator) | $\dfrac{\text{nominal GDP}}{\text{real GDP}} \times 100$ |

Slide 24: U.S. nominal GDP in 2007 was \$13,808 billion and real GDP (in 2000 dollars) \$11,524 billion, so the 2007 GDP deflator with base year 2000 is 13,808 / 11,524 × 100 ≈ 119.8. Prices rose about 20% from 2000 to 2007.

**Is the CPI biased?** Many economists think the CPI **overstates** inflation, for two reasons: (1) it prices a fixed basket, but consumers switch away from goods that became relatively expensive toward ones that became relatively cheap; (2) innovation widens choice, which makes a given amount of money worth more.

**Indexing.** Many payments are [indexed](term:indexing) to the CPI: they rise or fall with it. U.S. Social Security checks (48 million people) are adjusted every year to offset the rise in consumer prices.

```question q-econ-tracking-macroeconomy-008
```

```question q-econ-tracking-macroeconomy-010
```

## Key points

- GDP = value of all **final** goods and services produced in a year; no intermediate goods, used goods, household work, stocks and bonds or imports.
- Three equal ways: sum of value added; $C + I + G + X - M$; total factor income.
- Nominal GDP: current prices. Real GDP: base-year prices. Growth is measured with real GDP.
- Price index = basket cost now / basket cost in base year × 100; inflation rate = % change of the index.
- CPI (households), PPI (firms), GDP deflator = nominal / real × 100. The CPI tends to overstate inflation.
