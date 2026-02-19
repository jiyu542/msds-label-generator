import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (!apiKey || apiKey.includes("여기에")) {
    return NextResponse.json(
      { error: "Anthropic API 키가 설정되지 않았습니다. .env.local 파일에 ANTHROPIC_API_KEY를 입력해주세요." },
      { status: 400 }
    );
  }

  const { chemicalName } = await request.json();

  if (!chemicalName) {
    return NextResponse.json(
      { error: "화학물질명이 필요합니다." },
      { status: 400 }
    );
  }

  const systemPrompt = `당신은 화학물질 안전 전문가입니다. 사용자가 입력한 화학물질/제품에 대해 GHS 경고표지에 필요한 정보를 JSON으로 반환하세요.

반드시 아래 JSON 형식만 반환하세요 (마크다운 코드블록 없이 순수 JSON만):
{
  "productName": "화학물질명 (한글명 + 영문명)",
  "casNo": "CAS 번호 (모르면 '-')",
  "classification": "GHS 유해성·위험성 분류 (예: 인화성 액체 구분2, 급성 독성(경구) 구분3 등)",
  "pictograms": ["GHS02", "GHS06"],
  "signalWord": "위험 또는 경고",
  "hazardStatements": "H-코드와 유해·위험문구 (예: H225: 고인화성 액체 및 증기, H301: 삼키면 유독함)",
  "precautionaryStatements": "P-코드와 예방조치문구 (예: P210: 열·화염으로부터 멀리하시오)",
  "supplierName": "자료 출처",
  "supplierAddr": "",
  "supplierPhone": ""
}

pictograms 배열에는 해당하는 GHS 코드만 넣으세요:
- GHS01: 폭발성
- GHS02: 인화성
- GHS03: 산화성
- GHS04: 고압가스
- GHS05: 부식성
- GHS06: 급성독성 (해골)
- GHS07: 경고 (느낌표)
- GHS08: 건강유해성 (인체)
- GHS09: 환경유해성

정확한 화학물질이 아닌 상용 제품명(예: 아스트랄, 락스 등)의 경우에도 주요 성분을 기반으로 최대한 정확한 GHS 정보를 제공하세요.
알 수 없는 물질이면 일반적인 화학물질 안전 경고 정보를 제공하되, classification에 "AI 생성 정보 - 반드시 원본 MSDS를 확인하세요"를 포함하세요.`;

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1500,
        system: systemPrompt,
        messages: [
          {
            role: "user",
            content: `다음 화학물질/제품의 GHS 경고표지 정보를 JSON으로 작성해주세요: "${chemicalName}"`,
          },
        ],
      }),
    });

    if (!response.ok) {
      const errBody = await response.json().catch(() => ({}));
      const errMsg = errBody?.error?.message || `HTTP ${response.status}`;
      throw new Error(errMsg);
    }

    const result = await response.json();
    const raw = result.content?.[0]?.text || "";

    // Parse JSON - strip markdown fences if present
    const cleaned = raw.replace(/```json\s*/g, "").replace(/```\s*/g, "").trim();
    const data = JSON.parse(cleaned);

    return NextResponse.json({
      ...data,
      isAiGenerated: true,
    });
  } catch (err: any) {
    console.error("Anthropic API error:", err);

    if (err instanceof SyntaxError) {
      return NextResponse.json(
        { error: "AI 응답을 파싱할 수 없습니다. 다시 시도해주세요." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { error: `AI 요청 실패: ${err.message}` },
      { status: 500 }
    );
  }
}
