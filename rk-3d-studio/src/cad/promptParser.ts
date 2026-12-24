import {
  CadModelId, MaterialId, ModifierStackState, ParamValues,
  SculptBaseId, SculptShader, ViewMode, WorkspaceMode,
} from '../types';

export interface ParsedPromptResult {
  workspaceMode?: WorkspaceMode;
  sculptBase?: SculptBaseId;
  sculptShader?: SculptShader;
  cadModel?: CadModelId;
  paramUpdates: ParamValues;
  modifierUpdates?: Partial<ModifierStackState>;
  loadKg?: number;
  material?: MaterialId;
  explode?: number;
  stressMode?: boolean;
  viewMode?: ViewMode;
  summaryZh: string;
  summaryEn: string;
}

function toMm(val: number, unit?: string): number {
  const u = (unit || 'mm').toLowerCase();
  if (u === 'cm') return val * 10;
  if (u === 'in' || u === 'inch' || u === '吋') return val * 25.4;
  return val;
}

export function parsePrompt(raw: string, currentCad: CadModelId): ParsedPromptResult {
  const text = raw.trim();
  const lower = text.toLowerCase();
  const res: ParsedPromptResult = { paramUpdates: {}, summaryZh: '', summaryEn: '' };
  const notesZh: string[] = [];
  const notesEn: string[] = [];

  if (/(zbrush|雕刻|sculpt|紅蠟|red\s*wax|灰泥|gray\s*clay|頭像|bust|泥球|sphere|torus|環形)/i.test(lower)) {
    res.workspaceMode = 'sculpt';
    if (/(頭像|bust|臉|人頭)/i.test(lower)) { res.sculptBase = 'bust'; notesZh.push('ZBrush 頭像泥坯'); notesEn.push('Character Bust sculpt'); }
    else if (/(泥球|sphere|球)/i.test(lower)) { res.sculptBase = 'sphere'; notesZh.push('高模泥球'); notesEn.push('Clay Sphere'); }
    else if (/(torus|環|戒)/i.test(lower)) { res.sculptBase = 'torus'; notesZh.push('有機環形'); notesEn.push('Organic Torus'); }
    if (/(紅蠟|red\s*wax)/i.test(lower)) { res.sculptShader = 'redwax'; notesZh.push('Red Wax 紅蠟'); notesEn.push('Red Wax MatCap'); }
    else if (/(灰泥|gray\s*clay)/i.test(lower)) { res.sculptShader = 'grayclay'; notesZh.push('Gray Clay 灰泥'); notesEn.push('Gray Clay MatCap'); }
  }

  let targetCad = currentCad;
  if (/(magsafe|手機|螢幕|monitor|phone)/i.test(lower)) { res.workspaceMode = 'max'; res.cadModel = 'magsafe'; targetCad = 'magsafe'; notesZh.push('MagSafe 螢幕手機架'); notesEn.push('MagSafe Monitor Mount'); }
  else if (/(耳機|桌面|headphone|desk|clamp|夾)/i.test(lower)) { res.workspaceMode = 'max'; res.cadModel = 'headphone'; targetCad = 'headphone'; notesZh.push('桌面耳機理線夾'); notesEn.push('Desk Headphone Clamp'); }
  else if (/(外殼|盒|led|enclosure|box|散熱)/i.test(lower)) { res.workspaceMode = 'max'; res.cadModel = 'enclosure'; targetCad = 'enclosure'; notesZh.push('電子 / LED 外殼'); notesEn.push('Electronics / LED Enclosure'); }
  else if (/(齒輪|馬達|gear|motor|bracket|支架)/i.test(lower)) { res.workspaceMode = 'max'; res.cadModel = 'gear'; targetCad = 'gear'; notesZh.push('正齒輪與馬達支架'); notesEn.push('Spur Gear & Motor Bracket'); }

  const modUpdates: Partial<ModifierStackState> = {};
  const bendMatch = lower.match(/(?:bend|彎曲)\s*(-?\d+(?:\.\d+)?)/);
  if (bendMatch) { const a = Math.max(-120, Math.min(120, parseFloat(bendMatch[1]))); modUpdates.bend = { enabled: true, angle: a, axis: 'Y' }; notesZh.push('Bend 彎曲 ' + a + '°'); notesEn.push('Bend ' + a + '°'); }
  const twistMatch = lower.match(/(?:twist|扭轉)\s*(-?\d+(?:\.\d+)?)/);
  if (twistMatch) { const a = Math.max(-180, Math.min(180, parseFloat(twistMatch[1]))); modUpdates.twist = { enabled: true, angle: a, axis: 'Y' }; notesZh.push('Twist 扭轉 ' + a + '°'); notesEn.push('Twist ' + a + '°'); }
  const taperMatch = lower.match(/(?:taper|錐化)\s*(-?\d+(?:\.\d+)?)/);
  if (taperMatch) { const amt = Math.max(-0.7, Math.min(1, parseFloat(taperMatch[1]))); modUpdates.taper = { enabled: true, amount: amt, curve: 0 }; notesZh.push('Taper 錐化 ' + amt); notesEn.push('Taper ' + amt); }
  if (/(noise|雜訊)/i.test(lower)) { const nm = lower.match(/(?:noise|雜訊)\s*(\d+(?:\.\d+)?)/); const st = nm ? Math.min(12, parseFloat(nm[1])) : 3.5; modUpdates.noise = { enabled: true, strength: st, scale: 0.08 }; notesZh.push('Noise 雜訊 ' + st + 'mm'); notesEn.push('Noise ' + st + 'mm'); }
  if (Object.keys(modUpdates).length > 0) { res.modifierUpdates = modUpdates; if (!res.workspaceMode) res.workspaceMode = 'max'; }

  const lwhMatch = lower.match(/(\d+(?:\.\d+)?)\s*[x×*]\s*(\d+(?:\.\d+)?)\s*[x×*]\s*(\d+(?:\.\d+)?)\s*(mm|cm|in)?/);
  if (lwhMatch && targetCad === 'enclosure') {
    res.paramUpdates.length = Math.max(70, Math.min(180, Math.round(toMm(parseFloat(lwhMatch[1]), lwhMatch[4]))));
    res.paramUpdates.width = Math.max(50, Math.min(130, Math.round(toMm(parseFloat(lwhMatch[2]), lwhMatch[4]))));
    res.paramUpdates.height = Math.max(25, Math.min(80, Math.round(toMm(parseFloat(lwhMatch[3]), lwhMatch[4]))));
    notesZh.push('尺寸 ' + res.paramUpdates.length + '×' + res.paramUpdates.width + '×' + res.paramUpdates.height + 'mm');
    notesEn.push('Size ' + res.paramUpdates.length + '×' + res.paramUpdates.width + '×' + res.paramUpdates.height + 'mm');
  }

  const wallMatch = lower.match(/(?:加厚|壁厚|wall|thick(?:ness)?)\s*(\d+(?:\.\d+)?)\s*(mm|cm)?/);
  if (wallMatch) { res.paramUpdates.wallThick = Math.max(2, Math.min(10, toMm(parseFloat(wallMatch[1]), wallMatch[2]))); notesZh.push('壁厚 ' + res.paramUpdates.wallThick + 'mm'); notesEn.push('Wall ' + res.paramUpdates.wallThick + 'mm'); }

  const leadDim = lower.match(/^(\d+(?:\.\d+)?)\s*(mm|cm|in)/);
  if (leadDim) {
    const v = Math.round(toMm(parseFloat(leadDim[1]), leadDim[2]));
    if (targetCad === 'headphone') { res.paramUpdates.deskThick = Math.max(15, Math.min(55, v)); notesZh.push('桌面 ' + res.paramUpdates.deskThick + 'mm'); notesEn.push('Desk ' + res.paramUpdates.deskThick + 'mm'); }
    else if (targetCad === 'magsafe') { res.paramUpdates.monitorThick = Math.max(8, Math.min(35, v)); notesZh.push('螢幕 ' + res.paramUpdates.monitorThick + 'mm'); notesEn.push('Monitor ' + res.paramUpdates.monitorThick + 'mm'); }
  }

  const teethMatch = lower.match(/(\d+)\s*(?:齒|teeth|t\b)/);
  if (teethMatch && targetCad === 'gear') { res.paramUpdates.teeth = Math.max(12, Math.min(36, parseInt(teethMatch[1], 10))); notesZh.push(res.paramUpdates.teeth + ' 齒'); notesEn.push(res.paramUpdates.teeth + ' teeth'); }

  const loadMatch = lower.match(/(\d+(?:\.\d+)?)\s*(?:kg|公斤)/);
  if (loadMatch) { const kg = Math.max(0.5, Math.min(10, parseFloat(loadMatch[1]))); res.loadKg = kg; res.stressMode = true; notesZh.push('應力模擬 ' + kg + ' kg'); notesEn.push('Stress ' + kg + ' kg'); }
  else if (/(應力|熱圖|stress|負重|測試)/i.test(lower)) { res.stressMode = true; notesZh.push('開啟應力熱圖'); notesEn.push('Stress heatmap ON'); }

  if (/(鋁|alu|6061|cnc)/i.test(lower)) { res.material = 'ALU6061'; notesZh.push('鋁合金 6061'); notesEn.push('Aluminum 6061'); }
  else if (/petg/i.test(lower)) { res.material = 'PETG'; notesZh.push('PETG'); notesEn.push('PETG'); }
  else if (/\babs\b/i.test(lower)) { res.material = 'ABS'; notesZh.push('ABS'); notesEn.push('ABS'); }
  else if (/\bpla\b/i.test(lower)) { res.material = 'PLA'; notesZh.push('PLA'); notesEn.push('PLA'); }

  if (/(爆炸|拆解|explode)/i.test(lower)) { res.explode = 75; notesZh.push('爆炸圖 75%'); notesEn.push('Explode 75%'); }
  if (/(線框|wireframe)/i.test(lower)) res.viewMode = 'wireframe';
  else if (/(x-?ray|x光|透視)/i.test(lower)) res.viewMode = 'xray';
  else if (/(藍圖|blueprint)/i.test(lower)) res.viewMode = 'blueprint';

  res.summaryZh = notesZh.length ? notesZh.join(' · ') : '已套用指令「' + text + '」';
  res.summaryEn = notesEn.length ? notesEn.join(' · ') : 'Applied "' + text + '"';
  return res;
}
