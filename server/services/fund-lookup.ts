type FundLookupResult = {
  fundCode: string;
  fundName: string | null;
  nav: number | null;
  navDate: string | null;
};

export async function lookupFundByCode(fundCode: string): Promise<FundLookupResult> {
  const code = fundCode.trim();
  if (!/^\d{6}$/.test(code)) {
    return {
      fundCode: code,
      fundName: null,
      nav: null,
      navDate: null,
    };
  }

  const quote = await fetchFundQuote(code);
  if (quote) {
    return {
      fundCode: code,
      fundName: quote.name ?? null,
      nav: quote.nav,
      navDate: quote.navDate,
    };
  }

  const fallbackName = await fetchFundName(code);
  return {
    fundCode: code,
    fundName: fallbackName,
    nav: null,
    navDate: null,
  };
}

async function fetchFundQuote(code: string) {
  const text = await fetchText(`https://fundgz.1234567.com.cn/js/${code}.js`);
  if (!text) return null;
  const matched = text.match(/jsonpgz\(([\s\S]+)\);?/);
  if (!matched?.[1]) return null;

  try {
    const payload = JSON.parse(matched[1]) as {
      name?: string;
      dwjz?: string;
      jzrq?: string;
    };
    const nav = Number(payload.dwjz);
    const navDate = isDateString(payload.jzrq) ? payload.jzrq : null;
    return {
      name: payload.name?.trim() || null,
      nav: Number.isFinite(nav) && nav > 0 ? nav : null,
      navDate,
    };
  } catch {
    return null;
  }
}

async function fetchFundName(code: string) {
  const text = await fetchText(
    `https://fundsuggest.eastmoney.com/FundSearch/api/FundSearchAPI.ashx?m=1&key=${code}`,
  );
  if (!text) return null;

  try {
    const payload = JSON.parse(text) as {
      Datas?: Array<{ CODE?: string; NAME?: string }>;
    };
    const exact = payload.Datas?.find((item) => item.CODE === code);
    const first = exact ?? payload.Datas?.[0];
    return first?.NAME?.trim() || null;
  } catch {
    return null;
  }
}

async function fetchText(url: string) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetch(url, {
      method: "GET",
      cache: "no-store",
      signal: controller.signal,
      headers: {
        "User-Agent": "YieldStack/1.0",
      },
    });
    if (!response.ok) return null;
    return await response.text();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function isDateString(value?: string): value is string {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
}
