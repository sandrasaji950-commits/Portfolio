export const films = [
  ['ecom-world', 'Interactive 3D', 'E-commerce India 3D', '50,000 orders turned into a world you can click through.'],
  ['netflix-world', 'Interactive 3D', 'Netflix Cinema 3D', 'The Netflix catalogue as a city of studios, a cinema and homes.'],
  ['ecom-dashboard', 'Power BI', 'Sales performance dashboard', 'Category, region, order status and payment method in one view.'],
  ['netflix-dashboard', 'Power BI', 'Netflix content dashboard', 'Content mix, ratings, countries and catalogue growth.'],
  ['ecom-trends', 'Exploratory analysis', 'Sales trends and top products', 'Monthly sales and best sellers from the project dataset.'],
  ['ecom-heatmap', 'Exploratory analysis', 'What moves with what', 'A correlation heatmap across the numeric columns.'],
  ['ecom-segments', 'Machine learning', 'Customer segmentation', 'K-Means groups customers by spend, frequency and order value.'],
  ['netflix-catalogue', 'Exploratory analysis', 'Catalogue growth', 'Titles by release year and the leading countries.'],
];

export const projects = [
  {
    key: 'ecom', tab: 'E-commerce Sales Analysis', kind: 'Data analysis · Machine learning',
    name: 'E-commerce Sales Analysis', hook: 'From order rows to business decisions.',
    repo: 'https://github.com/sandrasaji950-commits/SALES_E-commerce', live: 'https://sandrasaji950-commits.github.io/SALES_E-commerce/',
    url: 'sandrasaji950-commits.github.io/SALES_E-commerce',
    beats: [
      ['The problem', 'Sales and profit patterns sit hidden inside order data: customers, products, payments and shipping.'],
      ['What I built', 'Cleaned and explored the data, then applied regression, Random Forest classification and K-Means segmentation.'],
      ['The result', 'Views of product, category and regional performance, with model outputs read as business insights.'],
    ],
    stack: 'Python · SQL · Pandas · NumPy · Matplotlib · Seaborn · Scikit-learn',
  },
  {
    key: 'netflix', tab: 'Netflix Content Analysis', kind: 'Data analysis · Power BI',
    name: 'Netflix Content Analysis', hook: 'What is really in the catalogue?',
    repo: 'https://github.com/sandrasaji950-commits/Netflix-Analysis', live: 'https://sandrasaji950-commits.github.io/Netflix-Analysis/',
    url: 'sandrasaji950-commits.github.io/Netflix-Analysis',
    beats: [
      ['The problem', 'Thousands of titles with genres, ratings, countries and years, and no quick way to see the mix.'],
      ['What I built', 'Cleaned and analysed the data with Python and SQL, explored ML workflows and built a Power BI dashboard.'],
      ['The result', 'A clear summary of content mix, ratings, countries and how the catalogue grew.'],
    ],
    stack: 'Python · SQL · Power BI · Pandas · NumPy · Matplotlib · Seaborn · Scikit-learn',
  },
];

// tone: k = black, b = blue, w = white
export const skills = {
  k: ['Data Cleaning', 'Data Transformation', 'EDA', 'Data Validation', 'Trend Analysis', 'KPI Analysis', 'Business Insights', 'Advanced Excel', 'PivotTables', 'PivotCharts', 'VLOOKUP', 'Lookup Functions', 'Excel Functions', 'Power BI', 'Power Query', 'DAX', 'Data Modeling', 'Interactive Dashboards', 'Data Visualization', 'Reporting', 'Dashboard Development'],
  b: ['Python', 'SQL', 'C', 'C++', 'MySQL', 'NumPy', 'Pandas', 'Matplotlib', 'Seaborn', 'Scikit-learn', 'Supervised Learning', 'Unsupervised Learning', 'Linear Regression', 'Classification', 'Random Forest', 'Logistic Regression', 'Decision Trees', 'K-Means', 'Hierarchical Clustering', 'DBSCAN'],
  w: ['Generative AI', 'AI Agents', 'Agentic AI', 'Workflow Automation', 'Git', 'GitHub', 'VS Code', 'ChatGPT', 'Claude', 'Google Gemini', 'AI-assisted Dev', 'Basic AWS', 'Basic Azure', 'Analytical Thinking', 'Problem Solving', 'Attention to Detail', 'Communi­cation', 'Team Collaboration', 'Fast Learning'],
};

export const miles = [
  { year: 2023, at: 2023.5, period: '2023 – 2026', title: 'Bachelor of Computer Applications', place: 'St. Kuriakose College, Kuruppampady', line: 'Affiliated to Mahatma Gandhi University.' },
  { year: 2026, at: 2026.4, period: '2026 · 6 months', title: 'Data Analytics & Power BI', place: 'LCC Aluva', line: 'A six-month course in data analytics and Power BI.' },
  { year: 2026, at: 2027, period: 'What’s next', title: 'Data Analyst', place: 'Entry-level role', line: 'Ready to turn raw data into trends, measures and insights.' },
];

export const numbers = [
  [50000, 'orders analysed', 'E-commerce Sales Analysis'],
  [6234, 'titles analysed', 'Netflix Content Data Analysis'],
  [2, 'projects built', 'Data cleaning to dashboards'],
  [6, 'months of training', 'Data Analytics & Power BI, LCC Aluva'],
];
