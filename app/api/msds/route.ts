import { NextRequest, NextResponse } from "next/server";

const BASE_URL = "https://msds.kosha.or.kr/openapi/service/msdschem";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const action = searchParams.get("action");
  const serviceKey = searchParams.get("serviceKey") || process.env.MSDS_API_KEY || "";

  if (!serviceKey || serviceKey === "여기에_공공데이터포털_서비스키_입력") {
    return NextResponse.json(
      { error: "API 키가 설정되지 않았습니다." },
      { status: 400 }
    );
  }

  const targetParams = new URLSearchParams();
  targetParams.set("serviceKey", serviceKey);
  searchParams.forEach((value, key) => {
    if (key !== "action" && key !== "serviceKey") {
      targetParams.set(key, value);
    }
  });

  const endpoint = action || "chemlist";
  const targetUrl = `${BASE_URL}/${endpoint}?${targetParams.toString()}`;

  try {
    const response = await fetch(targetUrl, {
      headers: { Accept: "application/xml" },
    });
    if (!response.ok) {
      return NextResponse.json(
        { error: `KOSHA API 오류: HTTP ${response.status}` },
        { status: response.status }
      );
    }
    const xmlText = await response.text();
    return new NextResponse(xmlText, {
      status: 200,
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: `API 요청 실패: ${err.message}` },
      { status: 500 }
    );
  }
}
