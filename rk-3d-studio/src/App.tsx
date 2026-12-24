import React, { useMemo, useRef, useState } from 'react';
import {
  Box, Brush, Download, Flame, Grid, Layers, RotateCcw,
  Sliders, Sparkles, Undo2, Wrench, Eye, Move3d,
} from 'lucide-react';
import {
  CadModelId, CameraPreset, EngineeringStats, Lang, MaterialId,
  ModifierStackState, PanelTab, ParamValues, SculptBaseId,
  SculptBrush, SculptShader, Unit, ViewMode, WorkspaceMode,
} from './types';
import { t } from './i18n';
import { MATERIALS } from './cad/materials';
import { buildCadAssembly, CAD_PARAMS, getDefaultParams } from './cad/models';
import { DEFAULT_MODIFIERS } from './cad/modifiers';
import { parsePrompt } from './cad/promptParser';
import { exportDXF, exportGLB, exportOBJ, exportPythonScript, exportSTL } from './cad/exporters';
import { Viewport3D, ViewportHandle, PenInfo } from './components/Viewport3D';

export default function App() {
  const [lang, setLang] = useState<Lang>('zh');
  const [unit, setUnit] = useState<Unit>('mm');
  const [workspaceMode, setWorkspaceMode] = useState<WorkspaceMode>('sculpt');
  const [activeTab, setActiveTab] = useState<PanelTab>('design');

  const [sculptBase, setSculptBase] = useState<SculptBaseId>('bust');
  const [sculptShader, setSculptShader] = useState<SculptShader>('redwax');
  const [sculptBrush, setSculptBrush] = useState<SculptBrush>('clay');
  const [brushRadius, setBrushRadius] = useState<number>(14);
  const [brushStrength, setBrushStrength] = useState<number>(0.45);
  const [symmetryX, setSymmetryX] = useState<boolean>(true);
  const [sculptPointerMode, setSculptPointerMode] = useState<'draw' | 'orbit'>('draw');
  const [undoCount, setUndoCount] = useState<number>(0);
  const [promptOpen, setPromptOpen] = useState<boolean>(false);
  const [mobileInfoOpen, setMobileInfoOpen] = useState<boolean>(false);
  const [mobileToolsOpen, setMobileToolsOpen] = useState<boolean>(false);

  // Apple Pencil / stylus
  const [penOnlySculpt, setPenOnlySculpt] = useState<boolean>(false);
  const penOnlyUserSet = useRef<boolean>(false);
  const [pressureToStrength, setPressureToStrength] = useState<boolean>(true);
  const [pressureToSize, setPressureToSize] = useState<boolean>(true);
  const [penInfo, setPenInfo] = useState<PenInfo>({ penDetected: false, pressure: 0, drawing: false, pointerType: '' });
  const handlePenInfo = (info: PenInfo) => {
    setPenInfo(info);
    if (info.penDetected && !penOnlyUserSet.current) setPenOnlySculpt(true);
  };

  const [cadModel, setCadModel] = useState<CadModelId>('magsafe');
  const [paramsByModel, setParamsByModel] = useState<Record<CadModelId, ParamValues>>({
    magsafe: getDefaultParams('magsafe'),
    headphone: getDefaultParams('headphone'),
    enclosure: getDefaultParams('enclosure'),
    gear: getDefaultParams('gear'),
  });
  const [modifiers, setModifiers] = useState<ModifierStackState>(DEFAULT_MODIFIERS);
  const [explode, setExplode] = useState<number>(0);
  const [viewMode, setViewMode] = useState<ViewMode>('solid');
  const [edgedFaces, setEdgedFaces] = useState<boolean>(false);

  const [stressMode, setStressMode] = useState<boolean>(false);
  const [materialId, setMaterialId] = useState<MaterialId>('PETG');
  const [loadKg, setLoadKg] = useState<number>(2.5);

  const [promptText, setPromptText] = useState<string>('');
  const [statusMsg, setStatusMsg] = useState<string>('');

  const [stats, setStats] = useState<EngineeringStats>({
    lengthMm: 62, widthMm: 58, heightMm: 88,
    volumeCm3: 94.2, massG: 50.2, printTimeMin: 150, filamentCostUsd: 1.2,
    vertexCount: 7746, triangleCount: 15360,
  });

  const vpRef = useRef<ViewportHandle>(null);
  const L = t(lang);
  const matSpec = MATERIALS[materialId];
  const currentParams = paramsByModel[cadModel];

  const assembly = useMemo(() => buildCadAssembly(cadModel, currentParams), [cadModel, currentParams]);
  const stressMetrics = useMemo(() => assembly.calcStress(loadKg, matSpec), [assembly, loadKg, matSpec]);

  const showToast = (msg: string) => {
    setStatusMsg(msg);
    const w = window as unknown as { __rkToast?: number };
    window.clearTimeout(w.__rkToast);
    w.__rkToast = window.setTimeout(() => setStatusMsg(''), 4500);
  };

  const fmtDim = (mm: number) => (unit === 'mm' ? mm.toFixed(1) : (mm / 25.4).toFixed(2));

  const handleSubdivide = () => {
    const r = vpRef.current?.subdivideSculpt();
    if (r === 'limit') showToast(L.subdivideLimit);
    else if (r === 'ok') showToast(L.subdivideDone);
  };

  const handleParamChange = (key: string, val: number) => {
    setParamsByModel((prev) => ({ ...prev, [cadModel]: { ...prev[cadModel], [key]: val } }));
  };

  const handleApplyPrompt = (rawText?: string) => {
    const q = (rawText ?? promptText).trim();
    if (!q) return;
    const parsed = parsePrompt(q, cadModel);
    if (parsed.workspaceMode) setWorkspaceMode(parsed.workspaceMode);
    if (parsed.sculptBase) setSculptBase(parsed.sculptBase);
    if (parsed.sculptShader) setSculptShader(parsed.sculptShader);
    if (parsed.cadModel) setCadModel(parsed.cadModel);
    if (Object.keys(parsed.paramUpdates).length > 0) {
      const target = parsed.cadModel ?? cadModel;
      setParamsByModel((prev) => ({ ...prev, [target]: { ...prev[target], ...parsed.paramUpdates } }));
    }
    if (parsed.modifierUpdates) setModifiers((prev) => ({ ...prev, ...parsed.modifierUpdates }));
    if (parsed.loadKg !== undefined) setLoadKg(parsed.loadKg);
    if (parsed.material) setMaterialId(parsed.material);
    if (parsed.explode !== undefined) setExplode(parsed.explode);
    if (parsed.stressMode !== undefined) setStressMode(parsed.stressMode);
    if (parsed.viewMode) setViewMode(parsed.viewMode);
    showToast(lang === 'zh' ? parsed.summaryZh : parsed.summaryEn);
  };

  const baseExportName = workspaceMode === 'sculpt' ? 'rk_zbrush_' + sculptBase : 'rk_3dsmax_' + cadModel;

  const handleExport = async (kind: 'obj' | 'stl' | 'glb' | 'dxf' | 'py') => {
    const root = vpRef.current?.getExportRoot();
    if (kind === 'dxf') {
      const bytes = exportDXF(assembly.dxfEntities, baseExportName);
      showToast(L.exportedMsg + ' ' + baseExportName + '.dxf (' + (bytes / 1024).toFixed(1) + ' KB)');
      return;
    }
    if (kind === 'py') {
      const bytes = exportPythonScript(assembly.pyScript, baseExportName);
      showToast(L.exportedMsg + ' ' + baseExportName + '_build123d.py (' + (bytes / 1024).toFixed(1) + ' KB)');
      return;
    }
    if (!root) return;
    if (kind === 'obj') {
      const bytes = exportOBJ(root, baseExportName);
      showToast(L.exportedMsg + ' ' + baseExportName + '.obj (' + (bytes / 1024).toFixed(1) + ' KB)');
    } else if (kind === 'stl') {
      const bytes = exportSTL(root, baseExportName);
      showToast(L.exportedMsg + ' ' + baseExportName + '.stl (' + (bytes / 1024).toFixed(1) + ' KB)');
    } else if (kind === 'glb') {
      const bytes = await exportGLB(root, baseExportName);
      showToast(L.exportedMsg + ' ' + baseExportName + '.glb (' + (bytes / 1024).toFixed(1) + ' KB)');
    }
  };

  const cadModels: { id: CadModelId; name: string }[] = [
    { id: 'magsafe', name: L.modelMagsafe },
    { id: 'headphone', name: L.modelHeadphone },
    { id: 'enclosure', name: L.modelEnclosure },
    { id: 'gear', name: L.modelGear },
  ];

  const bomItems = useMemo(() => assembly.bom(lang, stats.massG, matSpec), [assembly, lang, stats.massG, matSpec]);
  const buildSteps = useMemo(() => assembly.steps(lang, matSpec), [assembly, lang, matSpec]);

  return (
    <div className="studio-shell">
      <header className="studio-header">
        <div className="brand-group">
          <div className="brand-badge"><Box size={18} /></div>
          <div>
            <div className="brand-title">{L.brand}</div>
            <div className="brand-sub">{L.subtitle}</div>
          </div>
        </div>

        <div className="mode-switcher" role="tablist" aria-label="Workspace Mode">
          <button type="button" data-testid="mode-sculpt" className={'mode-btn ' + (workspaceMode === 'sculpt' ? 'active-sculpt' : '')} onClick={() => setWorkspaceMode('sculpt')}>
            <Brush size={14} /> {L.modeSculpt}
          </button>
          <button type="button" data-testid="mode-max" className={'mode-btn ' + (workspaceMode === 'max' ? 'active-max' : '')} onClick={() => setWorkspaceMode('max')}>
            <Layers size={14} /> {L.modeMax}
          </button>
        </div>

        <button type="button" data-testid="prompt-toggle" className={'pill-btn prompt-toggle' + (promptOpen ? ' active' : '')} onClick={() => setPromptOpen((v) => !v)} aria-label={L.promptToggle}>
          <Sparkles size={14} /> <span>{L.promptToggle}</span>
        </button>

        <form className={'prompt-form' + (promptOpen ? ' mobile-open' : '')} onSubmit={(e) => { e.preventDefault(); handleApplyPrompt(); }}>
          <Sparkles size={14} color="#f59e0b" />
          <input className="prompt-input" value={promptText} onChange={(e) => setPromptText(e.target.value)} placeholder={L.promptPlaceholder} aria-label="Prompt" />
          <button type="submit" className="prompt-submit">{L.promptRun}</button>
        </form>

        <div className="header-actions">
          <button type="button" className="pill-btn" onClick={() => setUnit((u) => (u === 'mm' ? 'in' : 'mm'))}>{unit}</button>
          <button type="button" data-testid="lang-toggle" className="pill-btn active" onClick={() => setLang((l) => (l === 'zh' ? 'en' : 'zh'))}>
            {lang === 'zh' ? 'EN' : '繁中'}
          </button>
        </div>
      </header>

      <main className="studio-main">
        <section className="viewport-pane">
          <Viewport3D
            ref={vpRef}
            workspaceMode={workspaceMode}
            sculptBase={sculptBase}
            sculptShader={sculptShader}
            sculptBrush={sculptBrush}
            brushRadius={brushRadius}
            brushStrength={brushStrength}
            symmetryX={symmetryX}
            sculptPointerMode={sculptPointerMode}
            penOnlySculpt={penOnlySculpt}
            pressureToStrength={pressureToStrength}
            pressureToSize={pressureToSize}
            onPenInfo={handlePenInfo}
            assembly={assembly}
            modifiers={modifiers}
            explode={explode}
            viewMode={viewMode}
            edgedFaces={edgedFaces}
            stressMode={stressMode}
            stressMetrics={stressMetrics}
            materialSpec={matSpec}
            onStatsChange={setStats}
            onUndoCountChange={setUndoCount}
          />

          <button type="button" data-testid="mobile-info-pill" className={'mobile-info-pill' + (mobileInfoOpen ? ' open' : '')} onClick={() => setMobileInfoOpen((v) => !v)}>
            ⓘ {L.infoPill}{workspaceMode === 'sculpt' ? ' · ✎ ' + Math.round(penInfo.pressure * 100) + '%' : ''}
          </button>
          <button type="button" data-testid="mobile-tools-pill" className={'mobile-tools-pill' + (mobileToolsOpen ? ' open' : '')} onClick={() => setMobileToolsOpen((v) => !v)}>
            <Grid size={12} /> {L.viewPill}
          </button>

          <div className={'vp-top-left' + (mobileToolsOpen ? ' mobile-open' : '')}>
            <div className="vp-bar">
              {(['persp', 'top', 'front', 'left'] as CameraPreset[]).map((c) => (
                <button key={c} type="button" className="vp-mini-btn" onClick={() => vpRef.current?.setCameraPreset(c)}>
                  {c === 'persp' ? L.camPersp : c === 'top' ? L.camTop : c === 'front' ? L.camFront : L.camLeft}
                </button>
              ))}
            </div>
            <div className="vp-bar">
              <button type="button" data-testid="edged-faces-btn" className={'vp-mini-btn ' + (edgedFaces ? 'active' : '')} onClick={() => setEdgedFaces((v) => !v)}>
                <Grid size={12} /> F4
              </button>
            </div>
          </div>

          {statusMsg && <div className="vp-status-toast">{statusMsg}</div>}

          <div className={'vp-hud' + (mobileInfoOpen ? ' mobile-open' : '')}>
            <div className="hud-row"><span className="hud-k">{L.hudDims}</span><span className="hud-v">{fmtDim(stats.lengthMm)}×{fmtDim(stats.widthMm)}×{fmtDim(stats.heightMm)} {unit}</span></div>
            <div className="hud-row"><span className="hud-k">{L.hudVol}</span><span className="hud-v">{stats.volumeCm3} cm³</span></div>
            <div className="hud-row"><span className="hud-k">{L.hudMass} ({matSpec.id})</span><span className="hud-v">{stats.massG} g</span></div>
            <div className="hud-row"><span className="hud-k">{L.hudPrint}</span><span className="hud-v">{Math.floor(stats.printTimeMin / 60)}h {stats.printTimeMin % 60}m · ${stats.filamentCostUsd}</span></div>
            <div className="hud-row"><span className="hud-k">{L.hudVerts}</span><span className="hud-v">{stats.vertexCount.toLocaleString()}</span></div>
          </div>

          {workspaceMode === 'sculpt' && (
            <div className={'pencil-badge' + (penInfo.penDetected ? ' detected' : '') + (mobileInfoOpen ? ' mobile-open' : '')} data-testid="pencil-badge">
              <div className="pencil-badge-title">
                <span className="pencil-dot" />
                {penInfo.penDetected ? L.pencilDetected : L.pencilReady}
              </div>
              <div className="pencil-meter-row">
                <span>{L.pencilPressure}</span>
                <div className="pencil-meter"><div className="pencil-meter-fill" style={{ width: Math.round(penInfo.pressure * 100) + '%' }} /></div>
                <span className="pencil-pct" data-testid="pencil-pressure">{Math.round(penInfo.pressure * 100)}%</span>
              </div>
              <button
                type="button"
                data-testid="pen-only-toggle"
                className={'toggle-pill ' + (penOnlySculpt ? 'on' : '')}
                onClick={() => { penOnlyUserSet.current = true; setPenOnlySculpt((v) => !v); }}
              >
                {L.penOnly}: {penOnlySculpt ? 'ON' : 'OFF'}
              </button>
            </div>
          )}

          {stressMode && (
            <div className="stress-legend" data-testid="stress-legend">
              <div className="hud-row" style={{ fontSize: 11 }}>
                <span style={{ fontWeight: 700, color: '#fde68a' }}>{L.peakStress}: {stressMetrics.peakStressMpa} MPa</span>
                <span className={'badge-' + stressMetrics.status} style={{ fontWeight: 700 }}>SF {stressMetrics.safetyFactor}×</span>
              </div>
              <div className="legend-gradient" />
              <div className="hud-row" style={{ fontSize: 10, color: '#94a3b8' }}>
                <span>0 MPa ({L.legendLow})</span>
                <span>{stressMetrics.yieldStrengthMpa} MPa ({L.legendHigh})</span>
              </div>
            </div>
          )}

          <div className="vp-bottom-dock">
            <div className={'vp-bar view-modes' + (mobileToolsOpen ? ' mobile-open' : '')}>
              {(['solid', 'wireframe', 'xray', 'blueprint'] as ViewMode[]).map((vm) => (
                <button key={vm} type="button" className={'vp-mini-btn ' + (viewMode === vm ? 'active' : '')} onClick={() => setViewMode(vm)}>
                  {vm === 'solid' ? L.viewSolid : vm === 'wireframe' ? L.viewWire : vm === 'xray' ? L.viewXray : L.viewBlue}
                </button>
              ))}
            </div>

            {workspaceMode === 'sculpt' ? (
              <div className="vp-bar sculpt-quick" style={{ gap: 4 }}>
                <button type="button" data-testid="finger-mode-toggle" className={'vp-mini-btn ' + (sculptPointerMode === 'orbit' ? 'active' : '')} onClick={() => setSculptPointerMode((m) => (m === 'draw' ? 'orbit' : 'draw'))} title={sculptPointerMode === 'draw' ? L.fingerSculpt : L.fingerOrbit}>
                  {sculptPointerMode === 'draw' ? <Brush size={12} /> : <Move3d size={12} />} {sculptPointerMode === 'draw' ? L.fingerSculpt : L.fingerOrbit}
                </button>
                <button type="button" className="vp-mini-btn" disabled={undoCount === 0} onClick={() => vpRef.current?.undoSculpt()} title={L.undo}>
                  <Undo2 size={12} /> {undoCount > 0 ? '(' + undoCount + ')' : ''}
                </button>
                <button type="button" className="vp-mini-btn" onClick={() => vpRef.current?.resetSculpt()} title={L.resetSculpt}>
                  <RotateCcw size={12} />
                </button>
              </div>
            ) : (
              <div className="explode-bar">
                <span style={{ color: '#cbd5e1', fontWeight: 600 }}>{L.explodeLabel}</span>
                <input type="range" data-testid="explode-slider" min={0} max={100} value={explode} onChange={(e) => setExplode(Number(e.target.value))} style={{ width: 110 }} />
                <span className="slider-val" style={{ minWidth: 34 }}>{explode}%</span>
              </div>
            )}
          </div>
        </section>

        <aside className="inspector-pane">
          <div className="tab-bar">
            <button type="button" data-testid="tab-design" className={'tab-btn ' + (activeTab === 'design' ? 'active' : '')} onClick={() => setActiveTab('design')}>
              <Sliders size={14} /> {L.tabDesign}
            </button>
            <button type="button" data-testid="tab-try" className={'tab-btn ' + (activeTab === 'try' ? 'active' : '')} onClick={() => setActiveTab('try')}>
              <Flame size={14} /> {L.tabTry}
            </button>
            <button type="button" data-testid="tab-build" className={'tab-btn ' + (activeTab === 'build' ? 'active' : '')} onClick={() => setActiveTab('build')}>
              <Download size={14} /> {L.tabBuild}
            </button>
          </div>

          {workspaceMode === 'sculpt' && activeTab === 'design' && (
            <div className="mobile-sculpt-strip" data-testid="mobile-sculpt-strip">
              <div className="mss-brushes">
                {([['move', L.brushMove], ['clay', L.brushClay], ['carve', L.brushCarve], ['smooth', L.brushSmooth], ['inflate', L.brushInflate], ['flatten', L.brushFlatten]] as [SculptBrush, string][]).map(([id, label]) => (
                  <button key={id} type="button" data-testid={'mbrush-' + id} className={'mss-brush' + (sculptBrush === id ? ' active' : '')} onClick={() => setSculptBrush(id)}><span className="mss-zh">{label.split(' ')[0]}</span>{label.includes(' ') ? ' ' : ''}<span className="mss-en">{label.split(' ').slice(1).join(' ')}</span></button>
                ))}
              </div>
              <div className="mss-sliders">
                <label><span>{L.brushRadiusShort} <b>{brushRadius}</b></span><input type="range" min={4} max={38} step={1} value={brushRadius} onChange={(e) => setBrushRadius(Number(e.target.value))} /></label>
                <label><span>{L.brushStrengthShort} <b>{Math.round(brushStrength * 100)}%</b></span><input type="range" min={0.05} max={1.0} step={0.05} value={brushStrength} onChange={(e) => setBrushStrength(Number(e.target.value))} /></label>
              </div>
              <div className="mss-actions">
                <button type="button" className={'mss-act' + (symmetryX ? ' on' : '')} onClick={() => setSymmetryX((v) => !v)}>{L.symmetryShort}</button>
                <button type="button" className="mss-act" disabled={undoCount === 0} onClick={() => vpRef.current?.undoSculpt()}><Undo2 size={12} /> {L.undo}</button>
                <button type="button" className="mss-act" data-testid="m-subdivide" onClick={handleSubdivide}>{L.subdivide}</button>
                <button type="button" className="mss-act" data-testid="m-relax" onClick={() => vpRef.current?.relaxSculpt()}>{L.relax}</button>
                <button type="button" className="mss-act" onClick={() => setSculptShader((sh) => (sh === 'redwax' ? 'grayclay' : sh === 'grayclay' ? 'pbr' : 'redwax'))}>
                  {sculptShader === 'redwax' ? L.shaderRedwax : sculptShader === 'grayclay' ? L.shaderGrayclay : L.shaderPbr}
                </button>
              </div>
            </div>
          )}
          <div className="inspector-scroll">
            <div className="chip-row">
              {L.chips.map((c) => (
                <button key={c.label} type="button" className="chip-btn" onClick={() => { setPromptText(c.text); handleApplyPrompt(c.text); }}>
                  {c.label}
                </button>
              ))}
            </div>

            {activeTab === 'design' && workspaceMode === 'sculpt' && (
              <>
                <div className="section-card">
                  <div className="section-title"><span>{L.sculptBase}</span><span style={{ fontSize: 10.5, color: '#e06346' }}>ZBrush MatCap</span></div>
                  <div className="grid-2">
                    {([['bust', L.baseBust], ['sphere', L.baseSphere], ['torus', L.baseTorus], ['cad', L.baseCad]] as [SculptBaseId, string][]).map(([id, label]) => (
                      <button key={id} type="button" className={'choice-btn ' + (sculptBase === id ? 'active-red' : '')} onClick={() => setSculptBase(id)}>{label}</button>
                    ))}
                  </div>
                </div>

                <div className="section-card">
                  <div className="section-title">{L.sculptShader}</div>
                  <div className="grid-3">
                    {([['redwax', L.shaderRedwax], ['grayclay', L.shaderGrayclay], ['pbr', L.shaderPbr]] as [SculptShader, string][]).map(([id, label]) => (
                      <button key={id} type="button" className={'choice-btn ' + (sculptShader === id ? 'active-red' : '')} onClick={() => setSculptShader(id)} style={{ justifyContent: 'center', textAlign: 'center' }}>{label}</button>
                    ))}
                  </div>
                </div>

                <div className="section-card">
                  <div className="section-title">
                    <span>{L.brushLabel}</span>
                    <button type="button" className={'toggle-pill ' + (symmetryX ? 'on' : '')} onClick={() => setSymmetryX((s) => !s)}>{L.symmetryX}: {symmetryX ? 'ON' : 'OFF'}</button>
                  </div>
                  <div className="grid-2">
                    {([['move', L.brushMove], ['clay', L.brushClay], ['carve', L.brushCarve], ['smooth', L.brushSmooth], ['inflate', L.brushInflate], ['flatten', L.brushFlatten]] as [SculptBrush, string][]).map(([id, label]) => (
                      <button key={id} type="button" className={'choice-btn ' + (sculptBrush === id ? 'active' : '')} onClick={() => setSculptBrush(id)}><Brush size={12} /> {label}</button>
                    ))}
                  </div>
                  <div className="slider-row">
                    <div className="slider-header"><span>{L.brushRadius}</span><span className="slider-val">{brushRadius} mm</span></div>
                    <input type="range" min={4} max={38} step={1} value={brushRadius} onChange={(e) => setBrushRadius(Number(e.target.value))} />
                  </div>
                  <div className="slider-row">
                    <div className="slider-header"><span>{L.brushStrength}</span><span className="slider-val">{Math.round(brushStrength * 100)}%</span></div>
                    <input type="range" min={0.05} max={1.0} step={0.05} value={brushStrength} onChange={(e) => setBrushStrength(Number(e.target.value))} />
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <button type="button" className="pill-btn" data-testid="subdivide-btn" onClick={handleSubdivide}>{L.subdivideMesh}</button>
                    <button type="button" className="pill-btn" data-testid="relax-btn" onClick={() => vpRef.current?.relaxSculpt()}>{L.relaxMesh}</button>
                  </div>
                  <div style={{ fontSize: 11, color: '#94a3b8', lineHeight: 1.45 }}>{L.sculptTip}</div>
                </div>

                <div className="section-card" data-testid="pencil-card">
                  <div className="section-title">
                    <span>{L.pencilTitle}</span>
                    <span style={{ fontSize: 10.5, color: penInfo.penDetected ? '#34d399' : '#94a3b8' }}>{penInfo.penDetected ? L.pencilDetected : L.pencilReady}</span>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    <button type="button" data-testid="pen-only-toggle-panel" className={'toggle-pill ' + (penOnlySculpt ? 'on' : '')} onClick={() => { penOnlyUserSet.current = true; setPenOnlySculpt((v) => !v); }}>{L.penOnly}: {penOnlySculpt ? 'ON' : 'OFF'}</button>
                    <button type="button" data-testid="pressure-strength-toggle" className={'toggle-pill ' + (pressureToStrength ? 'on' : '')} onClick={() => setPressureToStrength((v) => !v)}>{L.pressureStrength}: {pressureToStrength ? 'ON' : 'OFF'}</button>
                    <button type="button" data-testid="pressure-size-toggle" className={'toggle-pill ' + (pressureToSize ? 'on' : '')} onClick={() => setPressureToSize((v) => !v)}>{L.pressureSize}: {pressureToSize ? 'ON' : 'OFF'}</button>
                  </div>
                  <div style={{ fontSize: 11, color: '#94a3b8', lineHeight: 1.45 }}>{L.pencilHint}</div>                </div>
              </>
            )}

            {activeTab === 'design' && workspaceMode === 'max' && (
              <>
                <div className="section-card">
                  <div className="section-title"><span>{L.cadModelLabel}</span><Wrench size={13} color="#f59e0b" /></div>
                  <div className="grid-2">
                    {cadModels.map((m) => (
                      <button key={m.id} type="button" data-testid={'cad-' + m.id} className={'choice-btn ' + (cadModel === m.id ? 'active' : '')} onClick={() => setCadModel(m.id)}>{m.name}</button>
                    ))}
                  </div>
                </div>

                <div className="section-card">
                  <div className="section-title">{L.paramsTitle}</div>
                  {CAD_PARAMS[cadModel].map((spec) => (
                    <div className="slider-row" key={spec.key}>
                      <div className="slider-header"><span>{lang === 'zh' ? spec.labelZh : spec.labelEn}</span><span className="slider-val">{currentParams[spec.key]} {spec.unit}</span></div>
                      <input type="range" min={spec.min} max={spec.max} step={spec.step} value={currentParams[spec.key]} onChange={(e) => handleParamChange(spec.key, Number(e.target.value))} />
                    </div>
                  ))}
                </div>

                <div className="section-card">
                  <div className="section-title">
                    <span>{L.modifierTitle}</span>
                    <button type="button" className="pill-btn" style={{ padding: '2px 8px', fontSize: 10.5 }} onClick={() => setModifiers(DEFAULT_MODIFIERS)}>{L.resetModifiers}</button>
                  </div>

                  <div className={'mod-item ' + (modifiers.bend.enabled ? 'enabled' : '')}>
                    <div className="mod-head">
                      <span>{L.modBend}</span>
                      <button type="button" data-testid="mod-bend-toggle" className={'toggle-pill ' + (modifiers.bend.enabled ? 'on' : '')} onClick={() => setModifiers((m) => ({ ...m, bend: { ...m.bend, enabled: !m.bend.enabled } }))}>
                        <Eye size={10} style={{ display: 'inline', marginRight: 3 }} />{modifiers.bend.enabled ? 'ON' : 'OFF'}
                      </button>
                    </div>
                    {modifiers.bend.enabled && (
                      <>
                        <div className="slider-row">
                          <div className="slider-header"><span>{L.modAngle}</span><span className="slider-val">{modifiers.bend.angle}°</span></div>
                          <input type="range" min={-120} max={120} step={1} value={modifiers.bend.angle} onChange={(e) => setModifiers((m) => ({ ...m, bend: { ...m.bend, angle: Number(e.target.value) } }))} />
                        </div>
                        <div style={{ display: 'flex', gap: 5, alignItems: 'center', fontSize: 11 }}>
                          <span style={{ color: '#94a3b8' }}>{L.modAxis}:</span>
                          {(['X', 'Y', 'Z'] as const).map((ax) => (
                            <button key={ax} type="button" className={'vp-mini-btn ' + (modifiers.bend.axis === ax ? 'active' : '')} onClick={() => setModifiers((m) => ({ ...m, bend: { ...m.bend, axis: ax } }))}>{ax}</button>
                          ))}
                        </div>
                      </>
                    )}
                  </div>

                  <div className={'mod-item ' + (modifiers.twist.enabled ? 'enabled' : '')}>
                    <div className="mod-head">
                      <span>{L.modTwist}</span>
                      <button type="button" data-testid="mod-twist-toggle" className={'toggle-pill ' + (modifiers.twist.enabled ? 'on' : '')} onClick={() => setModifiers((m) => ({ ...m, twist: { ...m.twist, enabled: !m.twist.enabled } }))}>
                        <Eye size={10} style={{ display: 'inline', marginRight: 3 }} />{modifiers.twist.enabled ? 'ON' : 'OFF'}
                      </button>
                    </div>
                    {modifiers.twist.enabled && (
                      <div className="slider-row">
                        <div className="slider-header"><span>{L.modAngle}</span><span className="slider-val">{modifiers.twist.angle}°</span></div>
                        <input type="range" min={-180} max={180} step={5} value={modifiers.twist.angle} onChange={(e) => setModifiers((m) => ({ ...m, twist: { ...m.twist, angle: Number(e.target.value) } }))} />
                      </div>
                    )}
                  </div>

                  <div className={'mod-item ' + (modifiers.taper.enabled ? 'enabled' : '')}>
                    <div className="mod-head">
                      <span>{L.modTaper}</span>
                      <button type="button" className={'toggle-pill ' + (modifiers.taper.enabled ? 'on' : '')} onClick={() => setModifiers((m) => ({ ...m, taper: { ...m.taper, enabled: !m.taper.enabled } }))}>
                        <Eye size={10} style={{ display: 'inline', marginRight: 3 }} />{modifiers.taper.enabled ? 'ON' : 'OFF'}
                      </button>
                    </div>
                    {modifiers.taper.enabled && (
                      <div className="slider-row">
                        <div className="slider-header"><span>{L.modAmount}</span><span className="slider-val">{modifiers.taper.amount.toFixed(2)}</span></div>
                        <input type="range" min={-0.7} max={1.0} step={0.05} value={modifiers.taper.amount} onChange={(e) => setModifiers((m) => ({ ...m, taper: { ...m.taper, amount: Number(e.target.value) } }))} />
                      </div>
                    )}
                  </div>

                  <div className={'mod-item ' + (modifiers.noise.enabled ? 'enabled' : '')}>
                    <div className="mod-head">
                      <span>{L.modNoise}</span>
                      <button type="button" className={'toggle-pill ' + (modifiers.noise.enabled ? 'on' : '')} onClick={() => setModifiers((m) => ({ ...m, noise: { ...m.noise, enabled: !m.noise.enabled } }))}>
                        <Eye size={10} style={{ display: 'inline', marginRight: 3 }} />{modifiers.noise.enabled ? 'ON' : 'OFF'}
                      </button>
                    </div>
                    {modifiers.noise.enabled && (
                      <div className="slider-row">
                        <div className="slider-header"><span>{L.modStrength}</span><span className="slider-val">{modifiers.noise.strength.toFixed(1)} mm</span></div>
                        <input type="range" min={0.5} max={10} step={0.5} value={modifiers.noise.strength} onChange={(e) => setModifiers((m) => ({ ...m, noise: { ...m.noise, strength: Number(e.target.value) } }))} />
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}

            {activeTab === 'try' && (
              <>
                <div className="section-card">
                  <div className="section-title">
                    <span>{L.stressTitle}</span>
                    <button type="button" data-testid="stress-toggle" className={'toggle-pill ' + (stressMode ? 'on' : '')} onClick={() => setStressMode((s) => !s)}>{L.stressToggle}: {stressMode ? 'ON' : 'OFF'}</button>
                  </div>
                  <div style={{ fontSize: 11.5, color: '#94a3b8' }}>{L.materialLabel}</div>
                  <div className="grid-2">
                    {(Object.keys(MATERIALS) as MaterialId[]).map((mid) => (
                      <button key={mid} type="button" className={'choice-btn ' + (materialId === mid ? 'active' : '')} onClick={() => setMaterialId(mid)}>{lang === 'zh' ? MATERIALS[mid].nameZh : MATERIALS[mid].nameEn}</button>
                    ))}
                  </div>
                  <div className="slider-row">
                    <div className="slider-header"><span>{L.loadLabel}</span><span className="slider-val">{loadKg.toFixed(1)} kg ({(loadKg * 9.81).toFixed(1)} N)</span></div>
                    <input type="range" min={0.5} max={10} step={0.5} value={loadKg} onChange={(e) => setLoadKg(Number(e.target.value))} />
                  </div>
                </div>

                <div className="section-card">
                  <div className="grid-2">
                    <div className="metric-box"><div className="metric-label">{L.peakStress}</div><div className="metric-value">{stressMetrics.peakStressMpa} MPa</div></div>
                    <div className="metric-box"><div className="metric-label">{L.yieldStrength}</div><div className="metric-value">{stressMetrics.yieldStrengthMpa} MPa</div></div>
                    <div className="metric-box"><div className="metric-label">{L.safetyFactor}</div><div className={'metric-value badge-' + stressMetrics.status}>{stressMetrics.safetyFactor}×</div></div>
                    <div className="metric-box"><div className="metric-label">{L.estDeflection}</div><div className="metric-value">{stressMetrics.deflectionMm} mm</div></div>
                  </div>
                  <div style={{ fontSize: 11, color: '#94a3b8', lineHeight: 1.4 }}>⚠ {L.stressDisclaimer}</div>
                </div>
              </>
            )}

            {activeTab === 'build' && (
              <>
                <div className="section-card">
                  <div className="section-title">{L.exportTitle}</div>
                  <button type="button" data-testid="export-obj" className="export-btn" onClick={() => handleExport('obj')}><div><div style={{ fontSize: 12.5, fontWeight: 700 }}>Wavefront OBJ</div><div style={{ fontSize: 11, color: '#94a3b8' }}>{L.exportObjDesc}</div></div><span className="export-ext">.OBJ</span></button>
                  <button type="button" data-testid="export-stl" className="export-btn" onClick={() => handleExport('stl')}><div><div style={{ fontSize: 12.5, fontWeight: 700 }}>Binary STL</div><div style={{ fontSize: 11, color: '#94a3b8' }}>{L.exportStlDesc}</div></div><span className="export-ext">.STL</span></button>
                  <button type="button" data-testid="export-glb" className="export-btn" onClick={() => handleExport('glb')}><div><div style={{ fontSize: 12.5, fontWeight: 700 }}>Binary GLTF / GLB</div><div style={{ fontSize: 11, color: '#94a3b8' }}>{L.exportGlbDesc}</div></div><span className="export-ext">.GLB</span></button>
                  <button type="button" data-testid="export-dxf" className="export-btn" onClick={() => handleExport('dxf')}><div><div style={{ fontSize: 12.5, fontWeight: 700 }}>AutoCAD 2D DXF</div><div style={{ fontSize: 11, color: '#94a3b8' }}>{L.exportDxfDesc}</div></div><span className="export-ext">.DXF</span></button>
                  <button type="button" data-testid="export-py" className="export-btn" onClick={() => handleExport('py')}><div><div style={{ fontSize: 12.5, fontWeight: 700 }}>build123d STEP Script</div><div style={{ fontSize: 11, color: '#94a3b8' }}>{L.exportPyDesc}</div></div><span className="export-ext">.PY</span></button>
                </div>

                <div className="section-card">
                  <div className="section-title">{L.bomTitle}</div>
                  <table className="bom-table">
                    <thead><tr><th>{lang === 'zh' ? '零件' : 'Part'}</th><th>{lang === 'zh' ? '數量' : 'Qty'}</th><th>{lang === 'zh' ? '規格' : 'Spec'}</th></tr></thead>
                    <tbody>
                      {bomItems.map((b, i) => (
                        <tr key={i}><td>{b.part}</td><td style={{ whiteSpace: 'nowrap', fontFamily: 'var(--mono)' }}>{b.qty}</td><td style={{ color: '#94a3b8' }}>{b.spec}</td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="section-card">
                  <div className="section-title">{L.printTitle}</div>
                  <ol style={{ paddingLeft: 18, fontSize: 11.5, color: '#cbd5e1', lineHeight: 1.6, display: 'flex', flexDirection: 'column', gap: 5 }}>
                    {buildSteps.map((s, i) => <li key={i}>{s}</li>)}
                  </ol>
                </div>
              </>
            )}
          </div>
        </aside>
      </main>

      <footer className="studio-footer">
        <span>{L.footerCredit}</span>
        <a href="https://robotkitchen.us" target="_blank" rel="noreferrer">robotkitchen.us</a>
      </footer>
    </div>
  );
}
