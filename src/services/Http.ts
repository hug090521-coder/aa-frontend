export async function GET(url:string, postfix: string) {
  try {
    const res = await fetch(url + postfix, {
      method: "GET",
    });
    const jsonData = await res.json();
    return jsonData;
  } catch (error) {
    console.log(error);
    return null;
  }
}

export async function POST(url:string, postfix: string, body: any, apiKey?: string) {
  try {
    const headers: HeadersInit = {
      "Content-Type": "application/json",
    };

    if (apiKey) {
      headers["X-API-Key"] = apiKey;
    }

    const res = await fetch(url + postfix, {
      method: "POST",
      body: JSON.stringify(body),
      headers: headers,
    });
    const jsonData = await res.json();
    return jsonData;
  } catch (error) {
    console.log(error);
    return null;
  }
}