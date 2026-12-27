// Live product mocks. Every value comes from the project datasets. t runs 0→1 inside a beat.
const clamp = v => Math.max(0, Math.min(1, v));
const rows = (list, t) => `<div class="m-scan"><table>${list.map((r, i) => `<tr style="opacity:${clamp(t * 9 - i)}">${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table><i style="top:${(t * 1.4 % 1) * 100}%"></i></div>`;
const bars = (list, t) => list.map(([n, v, max], i) => `<div class="m-bar"><span>${n}</span><b><i style="width:${(v / max) * 100 * clamp(t * 2 - i * .12)}%"></i></b><em>${v}</em></div>`).join('');
const cards = (q, list, t) => `<div class="m-q" style="opacity:${clamp(t * 6)}">${q}</div><div class="m-cards">${list.map(([k, v], i) => `<div style="opacity:${clamp(t * 5 - 1 - i)};transform:translateY(${(1 - clamp(t * 5 - 1 - i)) * 20}px)"><small>${k}</small><strong>${v}</strong></div>`).join('')}</div>`;

export const mocks = {
  ecom: [
    t => `<h4>ecommerce_sales.csv · 50,000 rows</h4>` + rows([['Order', 'Product', 'Region', 'Sales ₹'], ['000001', 'T-Shirt', 'Central', '4,561'], ['000002', 'Football', 'North', '38,132'], ['000003', 'Hair Dryer', 'South', '8,532'], ['000004', 'Coffee Maker', 'Central', '12,341'], ['000005', 'Laptop Stand', 'West', '1,17,367'], ['000006', 'Headphones', 'South', '67,331']], t),
    t => `<h4>Sales by category, ₹ crore</h4>` + bars([['Electronics', 108.1, 108.1], ['Home & Kitchen', 23.7, 108.1], ['Sports', 15.9, 108.1], ['Fashion', 14.6, 108.1], ['Beauty', 7.1, 108.1]], t) + `<p class="m-call" style="opacity:${clamp(t * 4 - 2.4)}">Electronics leads sales</p>`,
    t => cards('What stands out?', [['Top product', 'Headphones'], ['Highest-profit region', 'North'], ['Avg. shipping', '3.52 days']], t),
  ],
  netflix: [
    t => `<h4>netflix_titles.csv · 6,234 rows</h4>` + rows([['Title', 'Type', 'Year', 'Rating'], ['Norm of the North', 'Movie', '2019', 'TV-PG'], ['Jandino', 'Movie', '2016', 'TV-MA'], ['Transformers Prime', 'TV Show', '2013', 'TV-Y7-FV'], ['Robots in Disguise', 'TV Show', '2016', 'TV-Y7'], ['#realityhigh', 'Movie', '2017', 'TV-14'], ['Apaches', 'TV Show', '2016', 'TV-MA']], t),
    t => `<h4>Content mix</h4><svg class="m-ring" viewBox="0 0 120 120"><circle cx="60" cy="60" r="46"/><circle class="v" cx="60" cy="60" r="46" stroke-dasharray="${289 * .684 * clamp(t * 1.5)} 289"/><text x="60" y="66">${Math.round(68 * clamp(t * 1.5))}%</text></svg><p class="m-call">Movies 68.4% · TV shows 31.6%</p>`,
    t => cards('What is in the catalogue?', [['Most common rating', 'TV-MA'], ['Peak release year', '2018'], ['Total titles', '6,234']], t),
  ],
};
