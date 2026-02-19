"use client";

import { useState, useRef, useCallback } from "react";

// ─── GHS Pictogram SVGs ─────────────────────────────────────────────
const GHS_PICTOS: Record<string, { svg: string; label: string }> = {
  GHS01: { label: "폭발성", svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><polygon points="50,2 98,50 50,98 2,50" fill="#fff" stroke="#f00" stroke-width="4"/><g transform="translate(25,22) scale(0.5)"><path d="M50 10 L55 30 L75 20 L65 40 L85 45 L65 55 L75 75 L55 65 L50 85 L45 65 L25 75 L35 55 L15 45 L35 40 L25 20 L45 30 Z" fill="#000"/></g></svg>` },
  GHS02: { label: "인화성", svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><polygon points="50,2 98,50 50,98 2,50" fill="#fff" stroke="#f00" stroke-width="4"/><g transform="translate(28,18) scale(0.45)"><path d="M50 5 C50 5 80 35 80 60 C80 80 65 95 50 95 C55 85 55 75 45 70 C40 75 42 85 35 90 C25 85 20 75 20 60 C20 35 50 5 50 5Z" fill="#000"/></g></svg>` },
  GHS03: { label: "산화성", svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><polygon points="50,2 98,50 50,98 2,50" fill="#fff" stroke="#f00" stroke-width="4"/><g transform="translate(25,20) scale(0.5)"><circle cx="50" cy="55" r="18" fill="#000"/><path d="M30 35 Q50 10 70 35" stroke="#000" stroke-width="8" fill="none"/><path d="M25 30 L35 40 L25 45Z" fill="#000"/><path d="M75 30 L65 40 L75 45Z" fill="#000"/></g></svg>` },
  GHS04: { label: "고압가스", svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><polygon points="50,2 98,50 50,98 2,50" fill="#fff" stroke="#f00" stroke-width="4"/><g transform="translate(28,25) scale(0.44)"><ellipse cx="50" cy="50" rx="30" ry="40" fill="none" stroke="#000" stroke-width="6"/><line x1="50" y1="10" x2="50" y2="5" stroke="#000" stroke-width="6"/><rect x="42" y="2" width="16" height="8" rx="2" fill="#000"/></g></svg>` },
  GHS05: { label: "부식성", svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><polygon points="50,2 98,50 50,98 2,50" fill="#fff" stroke="#f00" stroke-width="4"/><g transform="translate(24,20) scale(0.52)"><path d="M30 25 L35 25 L40 50 L25 50Z" fill="#000"/><path d="M60 25 L65 25 L70 50 L55 50Z" fill="#000"/><rect x="20" y="55" width="25" height="8" rx="2" fill="#000"/><rect x="55" y="55" width="25" height="8" rx="2" fill="#000"/><path d="M35 68 Q50 85 65 68" stroke="#000" stroke-width="4" fill="none"/></g></svg>` },
  GHS06: { label: "급성독성", svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><polygon points="50,2 98,50 50,98 2,50" fill="#fff" stroke="#f00" stroke-width="4"/><g transform="translate(28,18) scale(0.44)"><circle cx="50" cy="25" r="18" fill="#000"/><circle cx="42" cy="22" r="4" fill="#fff"/><circle cx="58" cy="22" r="4" fill="#fff"/><rect x="46" y="42" width="8" height="30" fill="#000"/><line x1="30" y1="52" x2="70" y2="52" stroke="#000" stroke-width="8"/><line x1="42" y1="72" x2="35" y2="90" stroke="#000" stroke-width="8"/><line x1="58" y1="72" x2="65" y2="90" stroke="#000" stroke-width="8"/></g></svg>` },
  GHS07: { label: "경고", svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><polygon points="50,2 98,50 50,98 2,50" fill="#fff" stroke="#f00" stroke-width="4"/><g transform="translate(38,22) scale(0.25)"><text x="50" y="85" text-anchor="middle" font-size="100" font-weight="bold" font-family="sans-serif" fill="#000">!</text></g></svg>` },
  GHS08: { label: "건강유해성", svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><polygon points="50,2 98,50 50,98 2,50" fill="#fff" stroke="#f00" stroke-width="4"/><g transform="translate(27,25) scale(0.46)"><path d="M50 10 L30 35 L20 35 L20 65 L30 65 L50 90 L70 65 L80 65 L80 35 L70 35Z" fill="#000"/><path d="M40 35 L50 50 L60 35 L65 35 L65 50 L50 65 L35 50 L35 35Z" fill="#fff"/></g></svg>` },
  GHS09: { label: "환경유해성", svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><polygon points="50,2 98,50 50,98 2,50" fill="#fff" stroke="#f00" stroke-width="4"/><g transform="translate(25,22) scale(0.5)"><path d="M30 60 Q40 40 50 55 Q55 30 65 50 Q75 35 70 60" stroke="#000" stroke-width="3" fill="#000"/><ellipse cx="50" cy="72" rx="30" ry="8" fill="none" stroke="#000" stroke-width="3"/></g></svg>` },
};

// ─── XML Parser ─────────────────────────────────────────────────────
function parseXmlItems(xmlText: string): any[] {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xmlText, "text/xml");
  const resultCode = doc.querySelector("resultCode")?.textContent;
  if (resultCode !== "00") {
    const msg = doc.querySelector("resultMsg")?.textContent || "API 오류";
    throw new Error(msg);
  }
  const items = doc.querySelectorAll("item");
  return Array.from(items).map((item) => {
    const obj: any = {};
    item.childNodes.forEach((node) => {
      if (node.nodeType === 1) {
        obj[(node as Element).tagName] = (node as Element).textContent || "";
      }
    });
    return obj;
  });
}

function findDetail(items: any[], keyword: string): string {
  const found = items.find((i: any) => (i.msdsItemNameKor || "").includes(keyword));
  return found?.itemDetail || "";
}

// ─── Main Component ────────────────────────────────────────────────
export default function Home() {
  const [serviceKey, setServiceKey] = useState("");
  const [searchWord, setSearchWord] = useState("");
  const [status, setStatus] = useState<{ type: string; msg: string } | null>(null);
  const [labelData, setLabelData] = useState<any>(null);
  const [showApiKey, setShowApiKey] = useState(false);
  const labelRef = useRef<HTMLDivElement>(null);

  // ── MSDS API call via proxy ──
  const apiFetch = useCallback(
    async (action: string, params: Record<string, string>) => {
      const qs = new URLSearchParams({ action, ...(serviceKey ? { serviceKey } : {}), ...params });
      const res = await fetch(`/api/msds?${qs}`);
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: `HTTP ${res.status}` }));
        throw new Error(err.error || `HTTP ${res.status}`);
      }
      const xml = await res.text();
      return parseXmlItems(xml);
    },
    [serviceKey]
  );

  // ── AI fallback call ──
  const fetchFromAI = async (chemicalName: string) => {
    setStatus({ type: "loading", msg: `MSDS DB에 없는 물질입니다. AI로 경고표지 생성 중...` });

    const res = await fetch("/api/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chemicalName }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: `HTTP ${res.status}` }));
      throw new Error(err.error || "AI 요청 실패");
    }

    return await res.json();
  };

  // ── Generate label: KOSHA first → AI fallback ──
  const generateLabel = async () => {
    if (!searchWord.trim()) {
      setStatus({ type: "error", msg: "화학물질명을 입력해주세요." });
      return;
    }

    setStatus({ type: "loading", msg: "화학물질 검색 중..." });
    setLabelData(null);

    try {
      // ━━ Step 1: Try KOSHA MSDS API ━━
      let usedAI = false;
      let listItems: any[] = [];

      try {
        listItems = await apiFetch("chemlist", {
          searchWrd: searchWord,
          searchCnd: "0",
          numOfRows: "10",
          pageNo: "1",
        });
      } catch (msdsErr: any) {
        // MSDS API itself failed (e.g., no key) - we'll try AI
        console.log("MSDS API error, trying AI:", msdsErr.message);
        listItems = [];
      }

      if (listItems.length > 0) {
        // ━━ KOSHA route: normal flow ━━
        const chem = listItems[0];
        const chemId = String(chem.chemId).padStart(6, "0");

        setStatus({ type: "loading", msg: `${chem.chemNameKor} 정보 조회 중...` });

        const [detail01, detail02] = await Promise.all([
          apiFetch("chemdetail01", { chemId }),
          apiFetch("chemdetail02", { chemId }),
        ]);

        const productName = findDetail(detail01, "제품명") || chem.chemNameKor;
        const classificationText = findDetail(detail02, "유해성·위험성 분류") || findDetail(detail02, "유해성");
        const pictogramText = findDetail(detail02, "그림문자");
        const signalWord = findDetail(detail02, "신호어");
        const hazardStmts = findDetail(detail02, "유해·위험문구");
        const precPrevention = findDetail(detail02, "예방");
        const precResponse = findDetail(detail02, "대응");
        const precStorage = findDetail(detail02, "저장");
        const precDisposal = findDetail(detail02, "폐기");
        const allPrec = [precPrevention, precResponse, precStorage, precDisposal].filter(Boolean).join(" ");

        const ghsCodes: string[] = [];
        if (pictogramText) {
          const matches = pictogramText.match(/GHS\d{2}/gi);
          if (matches) matches.forEach((m) => ghsCodes.push(m.toUpperCase()));
        }
        if (!ghsCodes.length && classificationText) {
          if (/인화/.test(classificationText)) ghsCodes.push("GHS02");
          if (/급성\s*독성/.test(classificationText)) ghsCodes.push("GHS06");
          if (/부식/.test(classificationText)) ghsCodes.push("GHS05");
          if (/발암|변이원|생식독/.test(classificationText)) ghsCodes.push("GHS08");
          if (/수생|환경/.test(classificationText)) ghsCodes.push("GHS09");
        }

        const supplierName = findDetail(detail01, "회사명");
        const supplierAddr = findDetail(detail01, "주소");
        const supplierPhone = findDetail(detail01, "긴급전화번호");

        setLabelData({
          productName,
          casNo: chem.casNo || "-",
          chemId,
          classification: classificationText,
          pictograms: ghsCodes,
          signalWord: signalWord || "",
          hazardStatements: hazardStmts || "",
          precautionaryStatements: allPrec || "",
          supplierName: supplierName || "안전보건공단",
          supplierAddr: supplierAddr || "",
          supplierPhone: supplierPhone || "",
          isAiGenerated: false,
        });

        setStatus({ type: "success", msg: "MSDS 데이터 기반 경고 라벨이 생성되었습니다." });
      } else {
        // ━━ AI fallback route ━━
        const aiData = await fetchFromAI(searchWord);

        setLabelData({
          productName: aiData.productName || searchWord,
          casNo: aiData.casNo || "-",
          chemId: "-",
          classification: aiData.classification || "",
          pictograms: aiData.pictograms || [],
          signalWord: aiData.signalWord || "경고",
          hazardStatements: aiData.hazardStatements || "",
          precautionaryStatements: aiData.precautionaryStatements || "",
          supplierName: aiData.supplierName || "AI 생성",
          supplierAddr: aiData.supplierAddr || "",
          supplierPhone: aiData.supplierPhone || "",
          isAiGenerated: true,
        });

        setStatus({ type: "success", msg: "AI 기반 경고 라벨이 생성되었습니다. (⚠ 참고용 - 반드시 공식 MSDS를 확인하세요)" });
      }
    } catch (err: any) {
      setStatus({ type: "error", msg: err.message || "알 수 없는 오류" });
    }
  };

  // ── Demo mode ──
  const loadDemo = () => {
    setLabelData({
      productName: "메탄올 (Methanol)",
      casNo: "67-56-1",
      chemId: "000055",
      classification: "인화성 액체 구분2, 급성 독성(경구) 구분3, 급성 독성(경피) 구분3, 급성 독성(흡입) 구분3, 특정 표적장기 독성(1회 노출) 구분1",
      pictograms: ["GHS02", "GHS06", "GHS08"],
      signalWord: "위험",
      hazardStatements: "H225: 고인화성 액체 및 증기, H301+H311+H331: 삼키거나 피부에 접촉하거나 흡입하면 유독함, H370: 장기에 손상을 일으킴(시신경)",
      precautionaryStatements: "P210: 열·스파크·화염·고온으로부터 멀리하시오. P280: 보호장갑/보안경을 착용하시오. P301+P310: 삼킨 경우 즉시 의료기관의 진찰을 받으시오. P403+P233: 환기가 잘 되는 곳에 보관하고 용기를 단단히 밀폐하시오.",
      supplierName: "안전보건공단",
      supplierAddr: "울산광역시 중구 종가로 400",
      supplierPhone: "052-703-0752",
      isAiGenerated: false,
    });
    setStatus({ type: "success", msg: "데모 데이터가 로드되었습니다." });
  };

  // ── Downloads ──
  const downloadHTML = () => {
    if (!labelRef.current) return;
    const html = `<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>MSDS 경고라벨 - ${labelData?.productName || ""}</title><link href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;700;900&display=swap" rel="stylesheet"><style>*{margin:0;padding:0;box-sizing:border-box}body{font-family:'Noto Sans KR',sans-serif;padding:20px;background:#f5f5f5}.label{background:#fff;border:3px solid #1a1a1a;border-radius:4px;color:#000;max-width:800px;margin:0 auto;overflow:hidden}.label-header{background:#f7f7f7;border-bottom:3px solid #1a1a1a;padding:14px 20px;text-align:center}.tag{display:inline-block;background:#ffeb3b;color:#000;padding:2px 10px;border-radius:4px;font-size:10px;font-weight:700}.tag-ai{display:inline-block;background:linear-gradient(90deg,#7c3aed,#2563eb);color:#fff;padding:2px 10px;border-radius:4px;font-size:10px;font-weight:700;margin-left:6px}.tag-section{background:#ffeb3b;color:#000;padding:3px 8px;border-radius:4px;font-size:10px;font-weight:700;white-space:nowrap;flex-shrink:0;line-height:16px}.product-name{font-size:28px;font-weight:900;margin-top:4px}.picto-row{display:flex;border-bottom:3px solid #1a1a1a;align-items:center}.picto-area{flex:1;display:flex;align-items:center;gap:10px;padding:14px 20px;flex-wrap:wrap}.picto-list{display:flex;gap:6px;flex-wrap:wrap}.signal-area{border-left:3px solid #1a1a1a;padding:20px 32px;text-align:center;min-width:130px}.signal-word{font-size:36px;font-weight:900;letter-spacing:0.08em;margin-top:6px}.signal-danger{color:#d32f2f}.signal-warning{color:#f57f17}.stmt-section{border-bottom:2px solid #1a1a1a;padding:12px 20px}.stmt-row{display:flex;gap:14px;align-items:flex-start}.stmt-content{display:flex;flex-wrap:wrap;gap:2px 0;font-size:12px;line-height:1.7;flex:1}.stmt-label-h{font-weight:700;color:#c62828;margin-right:6px}.stmt-label-p{font-weight:700;color:#1565c0;margin-right:6px}.supplier-section{padding:10px 20px;background:#f7f7f7;display:flex;gap:14px;align-items:center;font-size:12px;font-weight:700}.ai-banner{background:linear-gradient(90deg,#7c3aed,#2563eb);color:#fff;text-align:center;padding:8px 16px;font-size:11px;font-weight:700}.ai-banner span{opacity:0.8;font-weight:400}@media print{body{padding:0;background:#fff}.label{border-width:2px}}</style></head><body>${labelRef.current.innerHTML}</body></html>`;
    const blob = new Blob([html], { type: "text/html" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `MSDS_경고라벨_${labelData?.productName || "label"}.html`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const downloadPNG = async () => {
    if (!labelRef.current) return;
    try {
      const html2canvas = (await import("html2canvas")).default;
      const canvas = await html2canvas(labelRef.current, { scale: 3, backgroundColor: "#ffffff", useCORS: true });
      const a = document.createElement("a");
      a.href = canvas.toDataURL("image/png");
      a.download = `MSDS_경고라벨_${labelData?.productName || "label"}.png`;
      a.click();
    } catch {
      alert("PNG 저장에 실패했습니다. HTML 저장을 이용해주세요.");
    }
  };

  const printLabel = () => window.print();

  const signalClass = labelData?.signalWord?.includes("위험") ? "signal-danger" : "signal-warning";

  return (
    <div className="container">
      {/* Header */}
      <div className="header">
        <div className="header-badge">⚠ GHS COMPLIANT · AI POWERED</div>
        <h1>MSDS 경고 라벨 생성기</h1>
        <p>안전보건공단 MSDS API 기반 · 미등록 물질은 AI가 자동 작성</p>
      </div>

      {/* API Key */}
      <div className="card">
        <div className="settings-toggle" onClick={() => setShowApiKey(!showApiKey)}>
          <span>{showApiKey ? "▼" : "▶"}</span>
          <span>API 서비스키 설정 (선택)</span>
        </div>
        {showApiKey && (
          <div className="field">
            <label>공공데이터포털 서비스키</label>
            <input
              type="password"
              placeholder="data.go.kr에서 발급받은 서비스키 (미입력 시 서버 환경변수 사용)"
              value={serviceKey}
              onChange={(e) => setServiceKey(e.target.value)}
            />
          </div>
        )}
      </div>

      {/* Search */}
      <div className="card">
        <div className="search-row">
          <div className="field">
            <label>화학물질명 또는 제품명</label>
            <input
              placeholder="예: 메탄올, 벤젠, 아세톤, 락스, 아스트랄"
              value={searchWord}
              onChange={(e) => setSearchWord(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && generateLabel()}
            />
          </div>
          <button className="btn btn-primary" onClick={generateLabel} disabled={status?.type === "loading"}>
            {status?.type === "loading" ? "조회중..." : "라벨 생성"}
          </button>
        </div>

        <div className="demo-row">
          <button className="btn btn-ghost" onClick={loadDemo}>데모 보기</button>
          <span className="demo-hint">API키 없이 메탄올 샘플로 미리보기</span>
        </div>

        {status && (
          <div className={`status show ${status.type}`}>
            {status.type === "loading" && <div className="spinner" />}
            {status.msg}
          </div>
        )}
      </div>

      {/* Download bar */}
      {labelData && (
        <div className="download-bar show">
          <button className="btn-download btn-dl-html" onClick={downloadHTML}>HTML 저장</button>
          <button className="btn-download btn-dl-png" onClick={downloadPNG}>PNG 저장</button>
          <button className="btn-download btn-dl-print" onClick={printLabel}>인쇄</button>
        </div>
      )}

      {/* Label */}
      {labelData && (
        <div className="label-wrapper show">
          <div className="label" ref={labelRef}>
            {/* AI Banner */}
            {labelData.isAiGenerated && (
              <div className="ai-banner">
                🤖 AI 생성 경고표지 — <span>본 정보는 AI가 작성한 참고용이며, 반드시 공식 MSDS를 확인하세요</span>
              </div>
            )}

            {/* Header */}
            <div className="label-header">
              <span className="tag">GHS 경고표지</span>
              {labelData.isAiGenerated && <span className="tag-ai">AI 생성</span>}
              <div className="product-name">{labelData.productName}</div>
              <div style={{ fontSize: 12, color: "#555", marginTop: 2 }}>
                CAS No. {labelData.casNo}
              </div>
            </div>

            {/* Pictograms + Signal */}
            <div className="picto-row">
              <div className="picto-area">
                <span className="tag-section">그림문자</span>
                <div className="picto-list">
                  {labelData.pictograms.length > 0 ? (
                    labelData.pictograms.map((code: string) => {
                      const p = GHS_PICTOS[code];
                      return p ? (
                        <div key={code} title={`${code} - ${p.label}`} style={{ width: 56, height: 56 }} dangerouslySetInnerHTML={{ __html: p.svg }} />
                      ) : null;
                    })
                  ) : (
                    <span style={{ fontSize: 12, color: "#999" }}>해당없음</span>
                  )}
                </div>
              </div>
              <div className="signal-area">
                <span className="tag-section">신호어</span>
                <div className={`signal-word ${signalClass}`}>{labelData.signalWord || "-"}</div>
              </div>
            </div>

            {/* Hazard Statements */}
            {labelData.hazardStatements && (
              <div className="stmt-section">
                <div className="stmt-row">
                  <span className="tag-section">유해·위험문구</span>
                  <div className="stmt-content">
                    <span className="stmt-label-h">[H]</span>
                    {labelData.hazardStatements}
                  </div>
                </div>
              </div>
            )}

            {/* Precautionary Statements */}
            {labelData.precautionaryStatements && (
              <div className="stmt-section">
                <div className="stmt-row">
                  <span className="tag-section">예방조치문구</span>
                  <div className="stmt-content">
                    <span className="stmt-label-p">[P]</span>
                    {labelData.precautionaryStatements}
                  </div>
                </div>
              </div>
            )}

            {/* Classification */}
            {labelData.classification && (
              <div className="stmt-section">
                <div className="stmt-row">
                  <span className="tag-section">유해성분류</span>
                  <div className="stmt-content">{labelData.classification}</div>
                </div>
              </div>
            )}

            {/* Supplier */}
            <div className="supplier-section">
              <span className="tag-section">공급자</span>
              <span>
                {labelData.supplierName}
                {labelData.supplierAddr && ` | ${labelData.supplierAddr}`}
                {labelData.supplierPhone && ` | ${labelData.supplierPhone}`}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Info */}
      {labelData && (
        <div className="info-footer show">
          {labelData.isAiGenerated ? (
            <>
              ⚠️ 본 경고표지는 <strong>AI(Claude)</strong>가 생성한 <strong>참고용</strong> 정보입니다.
              <br />
              실제 사용 시 반드시 공식 MSDS 문서를 확인하세요.
              정확한 데이터는{" "}
              <a href="https://msds.kosha.or.kr" target="_blank" rel="noopener noreferrer">
                안전보건공단 MSDS 시스템
              </a>
              에서 확인할 수 있습니다.
            </>
          ) : (
            <>
              본 경고표지는 안전보건공단 MSDS 공공데이터를 기반으로 자동 생성되었습니다.
              <br />
              실제 사용 시 반드시 원본 MSDS 문서를 확인하세요. 데이터 출처:{" "}
              <a href="https://msds.kosha.or.kr" target="_blank" rel="noopener noreferrer">
                msds.kosha.or.kr
              </a>
            </>
          )}
        </div>
      )}
    </div>
  );
}
