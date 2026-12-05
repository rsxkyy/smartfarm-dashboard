"use client";

import { useEffect, useRef } from "react";

export default function Home() {
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    // Inject CSS
    const style = document.createElement("style");
    style.textContent = `
      @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
      :root{
        --bg:#070f0a;--panel:#0f1e14;--panel2:#152019;--line:#1e3326;
        --text:#e8f5ec;--muted:#7a9e87;--green:#4ade80;--green2:#16a34a;
        --orange:#fb923c;--red:#f87171;--blue:#60a5fa;--purple:#a78bfa;
        --shadow:0 8px 32px rgba(0,0,0,0.4);
        --shadow-sm:0 2px 8px rgba(0,0,0,0.3);
        --radius:20px;--radius-sm:12px;
        --transition:all 0.25s cubic-bezier(0.4,0,0.2,1);
      }
      *{box-sizing:border-box;margin:0;padding:0}
      body{
        background:#070f0a;
        background-image:
          radial-gradient(ellipse 80% 50% at 20% -10%,rgba(74,222,128,0.07) 0%,transparent 60%),
          radial-gradient(ellipse 60% 40% at 80% 100%,rgba(22,163,74,0.05) 0%,transparent 60%);
        color:var(--text);
        font-family:'Inter',ui-sans-serif,system-ui,sans-serif;
        min-height:100vh;
        line-height:1.5;
      }
      .wrap{max-width:1120px;margin:auto;padding:28px 20px 56px}

      /* Header */
      .top{
        display:flex;justify-content:space-between;align-items:center;
        gap:16px;margin-bottom:32px;
        padding-bottom:24px;border-bottom:1px solid var(--line);
      }
      .brand{display:flex;align-items:center;gap:14px}
      .logo{
        width:44px;height:44px;border-radius:14px;
        background:linear-gradient(135deg,#4ade80,#16a34a);
        display:grid;place-items:center;font-size:22px;
        box-shadow:0 0 20px rgba(74,222,128,0.25);
        flex-shrink:0;
      }
      .eyebrow{font-size:10px;letter-spacing:3px;color:var(--green);font-weight:700;text-transform:uppercase;opacity:0.8}
      .brand h1{font-size:20px;font-weight:700;letter-spacing:-0.5px;margin-top:2px}
      .online{
        display:flex;align-items:center;gap:8px;
        border:1px solid var(--line);background:rgba(15,30,20,0.8);
        padding:8px 14px;border-radius:999px;font-size:12px;color:var(--muted);
        backdrop-filter:blur(8px);white-space:nowrap;
        transition:var(--transition);
      }
      .dot{
        width:7px;height:7px;border-radius:50%;background:var(--green);
        box-shadow:0 0 8px var(--green);flex-shrink:0;
        animation:pulse 2s infinite;
      }
      @keyframes pulse{0%,100%{opacity:1;box-shadow:0 0 8px var(--green)}50%{opacity:0.6;box-shadow:0 0 16px var(--green)}}

      /* Hero */
      .hero{
        background:linear-gradient(135deg,rgba(22,163,74,0.12) 0%,rgba(15,30,20,0.6) 100%);
        border:1px solid rgba(74,222,128,0.15);border-radius:var(--radius);
        padding:28px 32px;box-shadow:var(--shadow);
        display:flex;justify-content:space-between;align-items:center;
        gap:20px;margin-bottom:32px;
        backdrop-filter:blur(12px);
        transition:var(--transition);
      }
      .hero:hover{border-color:rgba(74,222,128,0.25);box-shadow:0 12px 40px rgba(0,0,0,0.5)}
      .hero h2{font-size:22px;font-weight:700;margin-bottom:8px;letter-spacing:-0.5px}
      .hero p{color:rgba(232,245,236,0.6);font-size:13px;line-height:1.7;max-width:480px}
      .heroIcon{font-size:52px;opacity:0.9;filter:drop-shadow(0 4px 12px rgba(74,222,128,0.3))}

      /* Section title */
      .sectionTitle{
        font-size:11px;font-weight:700;letter-spacing:3px;text-transform:uppercase;
        color:var(--muted);margin:32px 0 16px;opacity:0.8;
      }

      /* Cards */
      .grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}
      .card{
        background:rgba(15,30,20,0.6);
        border:1px solid var(--line);border-radius:var(--radius);
        padding:20px;box-shadow:var(--shadow-sm);min-width:0;
        backdrop-filter:blur(8px);
        transition:var(--transition);
        position:relative;overflow:hidden;
      }
      .card::before{
        content:'';position:absolute;inset:0;border-radius:var(--radius);
        background:linear-gradient(135deg,rgba(74,222,128,0.03) 0%,transparent 60%);
        pointer-events:none;
      }
      .card:hover{border-color:rgba(74,222,128,0.2);transform:translateY(-2px);box-shadow:var(--shadow)}
      .metricHead{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px}
      .metricHead span:first-child{font-size:11px;color:var(--muted);font-weight:500;letter-spacing:0.3px}
      .metricIcon{font-size:18px;opacity:0.8}
      .metric{
        font-size:32px;font-weight:800;letter-spacing:-1.5px;
        margin:12px 0 4px;color:var(--text);
        transition:var(--transition);
      }
      .unit{font-size:14px;color:var(--muted);font-weight:500;margin-left:2px}
      .sub{font-size:11px;color:var(--muted);margin-top:8px;line-height:1.5;overflow-wrap:anywhere;opacity:0.8}
      .bar{height:4px;background:rgba(255,255,255,0.06);border-radius:999px;overflow:hidden;margin-top:14px}
      .bar>i{display:block;height:100%;width:0;background:linear-gradient(90deg,var(--green2),var(--green));border-radius:999px;transition:width 0.6s cubic-bezier(0.4,0,0.2,1)}
      .status{
        display:inline-flex;align-items:center;gap:5px;
        font-size:10px;padding:4px 10px;border-radius:999px;
        background:rgba(74,222,128,0.1);color:var(--green);
        font-weight:600;letter-spacing:0.3px;margin-top:8px;
        border:1px solid rgba(74,222,128,0.15);
      }
      .status.warn{background:rgba(251,146,60,0.1);color:var(--orange);border-color:rgba(251,146,60,0.2)}
      .status.bad{background:rgba(248,113,113,0.1);color:var(--red);border-color:rgba(248,113,113,0.2)}

      /* Actuator cards */
      .actGrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
      .act{padding:22px}
      .actTop{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:4px}
      .actName{font-size:15px;font-weight:700;letter-spacing:-0.3px}
      .actEmoji{font-size:26px;opacity:0.85}
      .actState{display:flex;align-items:center;gap:10px;margin:16px 0 14px}
      .stateLamp{
        width:10px;height:10px;border-radius:50%;background:#1e3326;
        flex-shrink:0;transition:var(--transition);
      }
      .stateLamp.on{
        background:var(--green);
        box-shadow:0 0 10px var(--green),0 0 20px rgba(74,222,128,0.3);
        animation:pulse 2s infinite;
      }
      .stateText{font-size:22px;font-weight:800;letter-spacing:-0.5px;transition:var(--transition)}
      .modeLabel{font-size:10px;color:var(--muted);margin-bottom:8px;letter-spacing:0.5px;text-transform:uppercase;font-weight:600}
      .seg{
        display:flex;gap:4px;background:rgba(0,0,0,0.3);
        padding:4px;border-radius:var(--radius-sm);border:1px solid var(--line);
      }
      .seg button{
        flex:1;border:0;background:transparent;color:var(--muted);
        padding:9px 8px;border-radius:9px;font-weight:600;font-size:11px;
        cursor:pointer;transition:var(--transition);letter-spacing:0.5px;
      }
      .seg button:hover{color:var(--text);background:rgba(74,222,128,0.08)}
      .seg button.active{
        background:linear-gradient(135deg,rgba(22,163,74,0.4),rgba(74,222,128,0.2));
        color:#d1fae5;box-shadow:0 2px 8px rgba(0,0,0,0.3);
        border:1px solid rgba(74,222,128,0.2);
      }
      .manual{
        display:flex;align-items:center;justify-content:space-between;
        gap:12px;margin-top:12px;padding:12px 14px;
        border:1px solid var(--line);border-radius:var(--radius-sm);
        background:rgba(0,0,0,0.2);transition:var(--transition);
      }
      .manual:hover{border-color:rgba(74,222,128,0.15)}
      .switchInfo{display:flex;flex-direction:column;gap:3px;min-width:0}
      .switchTitle{font-size:11px;font-weight:700;color:var(--text);letter-spacing:0.2px}
      .switchCaption{font-size:10px;color:var(--muted);line-height:1.5}
      .toggle{position:relative;display:inline-block;width:52px;height:28px;flex:0 0 52px}
      .toggle input{opacity:0;width:0;height:0;position:absolute}
      .slider{
        position:absolute;inset:0;cursor:pointer;
        background:rgba(255,255,255,0.08);
        border:1px solid rgba(255,255,255,0.1);
        border-radius:999px;transition:var(--transition);
      }
      .slider:before{
        content:'';position:absolute;width:20px;height:20px;
        left:3px;top:3px;background:#fff;border-radius:50%;
        transition:var(--transition);box-shadow:0 2px 6px rgba(0,0,0,0.3);
      }
      .toggle input:checked+.slider{background:linear-gradient(135deg,var(--green2),var(--green));border-color:transparent;box-shadow:0 0 12px rgba(74,222,128,0.3)}
      .toggle input:checked+.slider:before{transform:translateX(24px)}
      .toggle input:disabled+.slider{opacity:0.35;cursor:not-allowed}
      .hint{font-size:11px;line-height:1.6;color:var(--muted);margin-top:12px;opacity:0.8}

      /* Footer & Toast */
      .footer{color:rgba(122,158,135,0.5);text-align:center;font-size:11px;margin-top:40px;line-height:2;letter-spacing:0.5px}
      .toast{
        position:fixed;left:50%;bottom:28px;
        transform:translate(-50%,16px);opacity:0;
        background:rgba(20,40,28,0.95);color:#d1fae5;
        padding:12px 20px;border-radius:var(--radius-sm);
        font-size:13px;font-weight:600;
        box-shadow:0 8px 32px rgba(0,0,0,0.4),0 0 0 1px rgba(74,222,128,0.2);
        transition:all 0.3s cubic-bezier(0.34,1.56,0.64,1);
        pointer-events:none;backdrop-filter:blur(12px);
        white-space:nowrap;
      }
      .toast.show{opacity:1;transform:translate(-50%,0)}
      button:focus-visible{outline:2px solid var(--green);outline-offset:3px;border-radius:4px}

      /* ModeBadge */
      #pumpModeBadge,#fanModeBadge,#phpumpModeBadge,#lampModeBadge{
        font-size:9px;padding:3px 8px;border-radius:999px;
        background:rgba(74,222,128,0.1);color:var(--green);
        font-weight:700;letter-spacing:1px;text-transform:uppercase;
        border:1px solid rgba(74,222,128,0.15);transition:var(--transition);
      }
      #pumpModeBadge.warn,#fanModeBadge.warn,#phpumpModeBadge.warn,#lampModeBadge.warn{
        background:rgba(251,146,60,0.1);color:var(--orange);border-color:rgba(251,146,60,0.2);
      }

      @media(max-width:780px){
        .grid{grid-template-columns:repeat(2,minmax(0,1fr))}
        .wrap{padding:20px 16px 40px}
        .hero{padding:22px 20px}
        .hero h2{font-size:19px}
        .top{margin-bottom:24px}
      }
      @media(max-width:480px){
        .brand h1{font-size:17px}
        .logo{width:38px;height:38px;font-size:18px}
        .actGrid{grid-template-columns:1fr}
        .metric{font-size:28px}
        .card{padding:16px}
        .heroIcon{font-size:40px}
        .hero{padding:18px}
      }
    `;
    document.head.appendChild(style);

    // Inject JS logic
    const script = document.createElement("script");
    script.textContent = `
      const $=id=>document.getElementById(id);
      let toastTimer;
      function showToast(msg){const t=$('toast');t.textContent=msg;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2100)}
      function fmt(v,n=1){return (v===null||v===undefined||Number.isNaN(Number(v)))?'--':Number(v).toFixed(n)}
      async function api(path,body){const opt=body?{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(body)}:{};const r=await fetch(path,opt);if(!r.ok){let msg=await r.text();try{const j=JSON.parse(msg);msg=j.message||msg}catch(e){}throw new Error(msg)}return r.json()}
      async function setMode(device,mode){try{await api('/api/mode',{device,mode});showToast('Mode '+device+' diubah ke '+mode.toUpperCase());await refresh()}catch(e){showToast(e.message||'Gagal mengubah mode');await refresh()}}
      async function setManual(device,state){try{const j=await api('/api/manual',{device,state});if(!j.ok){showToast(j.message||'Pilih mode MANUAL terlebih dahulu');await refresh();return}showToast(device+' '+state.toUpperCase());await refresh()}catch(e){showToast(e.message||'Perintah gagal dikirim');await refresh()}}
      async function setManualSwitch(device,checked){await setManual(device,checked?'on':'off')}
      window.setMode=setMode;window.setManual=setManual;window.setManualSwitch=setManualSwitch;
      function renderAct(device,on,auto){
        $(device+'State').textContent=on?'ON':'OFF';
        $(device+'Lamp').classList.toggle('on',!!on);
        $(device+'ModeBadge').textContent=auto?'OTOMATIS':'MANUAL';
        $(device+'ModeBadge').classList.toggle('warn',!auto);
        $(device+'Auto').classList.toggle('active',!!auto);
        $(device+'Manual').classList.toggle('active',!auto);
        $(device+'Switch').checked=!!on;
        $(device+'Switch').disabled=!!auto;
        $(device+'SwitchText').textContent=auto?(on?'ON · dikendalikan otomatis':'OFF · dikendalikan otomatis'):(on?'ON · manual aktif':'OFF · manual nonaktif');
        const hints={
          pump:['Pompa dikendalikan fuzzy berdasarkan kelembapan tanah. Switch terkunci dalam mode otomatis.','Mode manual: geser switch untuk menyalakan atau mematikan pompa.'],
          fan:['Kipas dikendalikan fuzzy berdasarkan suhu DHT22. Switch terkunci dalam mode otomatis.','Mode manual: geser switch untuk menyalakan atau mematikan kipas.'],
          phpump:['Pompa dolomit satu arah: AUTO memerlukan validasi probe tanah, konsentrasi suspensi, dan debit pompa.','Mode manual: pulsa 0,10 g; tetap perlu setelan suspensi/debit dan dibatasi total dosis serta jeda 7 hari.'],
          lamp:['Mode AUTO: fuzzy LDR menyalakan lampu saat gelap dan mematikannya saat terang. Indeks LDR bukan lux/PPFD.','Mode manual: geser switch untuk menyalakan atau mematikan lampu.']
        };
        $(device+'Hint').textContent=auto?hints[device][0]:hints[device][1];
      }
      async function refresh(){
        try{
          const d=await api('/api/status');
          if(!d.connected){
            $('connectionText').textContent='Menunggu ESP32...';
            $('connectionDot').style.background='var(--orange)';
            return;
          }
          $('connectionText').textContent='ESP32 Terhubung';$('connectionDot').style.background='var(--green)';
          $('temp').innerHTML=d.dhtValid?fmt(d.temperature,1)+'<span class="unit"> °C</span>':'--<span class="unit"> °C</span>';
          $('humidity').innerHTML=d.dhtValid?fmt(d.humidity,1)+'<span class="unit"> %</span>':'--<span class="unit"> %</span>';
          $('tempState').textContent=d.dhtValid?'DHT22 aktif · GPIO 21':'DHT22 belum terbaca';$('tempState').style.color=d.dhtValid?'var(--muted)':'var(--orange)';
          $('soil').innerHTML=fmt(d.soilPercent,1)+'<span class="unit"> %</span>';$('soilBar').style.width=Math.max(0,Math.min(100,d.soilPercent))+'%';$('soilAdc').textContent='ADC: '+d.soilADC+' · relatif';
          $('ldr').innerHTML=d.ldrADC+'<span class="unit"> ADC</span>';$('ldrState').textContent=d.ldrCalibrated?('Cahaya relatif: '+fmt(d.lightPercent,1)+' %'):'Kalibrasi ADC gelap/terang belum disetel';
          $('phValue').innerHTML=d.phValid?fmt(d.phValue,2)+'<span class="unit"> pH</span>':'--<span class="unit"> pH</span>';
          $('phAdc').textContent=d.phValid?('ADC median: '+fmt(d.phADC,1)+' · sebaran: '+fmt(d.phSpread,1)+' · '+d.phMilliVolts+' mV'):(d.phMeasuring?'DMS aktif · stabilisasi 10 detik':'Menunggu pembacaan DMS');
          $('phStatus').textContent=!d.phValid?(d.phMeasuring?'Mengukur':'Menunggu'):(!d.phInRange?'Di luar rentang':(d.phStable?'Stabil':'Tidak stabil'));
          $('phStatus').style.color=d.phValid?(d.phInRange&&d.phStable?'var(--green)':'var(--orange)'):'var(--muted)';
          $('phVolt').textContent=d.phInRange?'Rentang kalibrasi buffer 4.01–9.18':'Hasil di luar rentang kalibrasi perlu validasi';
          $('pumpFuzzy').innerHTML=fmt(d.pumpFuzzySeconds,2)+'<span class="unit"> detik</span>';
          $('fanFuzzy').innerHTML=d.dhtValid?fmt(d.fanFuzzySeconds,2)+'<span class="unit"> detik</span>':'--<span class="unit"> detik</span>';
          $('phPumpFuzzy').innerHTML=fmt(d.phPumpFuzzyGrams,2)+'<span class="unit"> gram</span>';
          $('phPumpFuzzyHint').textContent=(d.phPumpAutoAvailable?'AUTO siap jika pH stabil dan jeda selesai':'AUTO terkunci: validasi sensor tanah, konsentrasi, dan debit')+' · pH rendah '+d.phLowConfirmCount+'/'+d.phLowConfirmRequired+' sampel · total perintah '+fmt(d.phTotalDolomiteGrams,2)+'/'+fmt(d.phMaxDolomiteGrams,1)+' g'+(d.phDosingLockout?' · jeda 7 hari':'');
          $('lampFuzzy').innerHTML=d.lampFuzzyDemand===null?'--<span class="unit"> %</span>':fmt(d.lampFuzzyDemand,1)+'<span class="unit"> %</span>';
          $('lampFuzzyHint').textContent=d.ldrCalibrated?('Cahaya relatif: '+fmt(d.lightPercent,1)+'% · kebutuhan fuzzy ON ≥ 65%, OFF ≤ 35%'):'Kalibrasi LDR gelap/terang diperlukan';
          renderAct('pump',d.pumpOn,d.pumpAuto);
          renderAct('fan',d.fanOn,d.fanAuto);
          renderAct('phpump',d.phPumpOn,d.phPumpAuto);
          renderAct('lamp',d.lampOn,d.lampAuto);
        }catch(e){$('connectionText').textContent='ESP32 Terputus';$('connectionDot').style.background='var(--red)'}
      }
      refresh();setInterval(refresh,2000);
    `;
    document.body.appendChild(script);
  }, []);

  return (
    <>
      <div className="wrap">
        <header className="top">
          <div className="brand">
            <div className="logo">🌱</div>
            <div>
              <div className="eyebrow">IoT Greenhouse</div>
              <h1>Smart Farming</h1>
            </div>
          </div>
          <div className="online">
            <span className="dot" id="connectionDot"></span>
            <span id="connectionText">Menghubungkan...</span>
          </div>
        </header>

        <section className="hero">
          <div>
            <div className="eyebrow">ESP32 Control Center</div>
            <h2>Greenhouse Dashboard</h2>
            <p>Monitoring lingkungan dan kendali perangkat secara langsung melalui jaringan Wi-Fi ESP32.</p>
          </div>
          <div className="heroIcon">🌿</div>
        </section>

        <div className="sectionTitle">Monitoring Sensor</div>
        <section className="grid">
          <article className="card"><div className="metricHead"><span>Suhu Udara</span><span className="metricIcon">🌡️</span></div><div className="metric" id="temp">--<span className="unit"> °C</span></div><div className="sub" id="tempState">DHT22 menunggu data</div></article>
          <article className="card"><div className="metricHead"><span>Kelembapan Udara</span><span className="metricIcon">💧</span></div><div className="metric" id="humidity">--<span className="unit"> %</span></div><div className="sub">Sensor DHT22</div></article>
          <article className="card"><div className="metricHead"><span>Kelembapan Tanah</span><span className="metricIcon">🌱</span></div><div className="metric" id="soil">--<span className="unit"> %</span></div><div className="bar"><i id="soilBar"></i></div><div className="sub" id="soilAdc">ADC: --</div></article>
          <article className="card"><div className="metricHead"><span>Intensitas Cahaya</span><span className="metricIcon">☀️</span></div><div className="metric" id="ldr">--<span className="unit"> ADC</span></div><div className="sub" id="ldrState">Rentang ADC 0–4095</div></article>
          <article className="card"><div className="metricHead"><span>Estimasi pH Tanah</span><span className="metricIcon">🧪</span></div><div className="metric" id="phValue">--<span className="unit"> pH</span></div><div className="sub" id="phAdc">Menunggu pembacaan DMS</div></article>
          <article className="card"><div className="metricHead"><span>Status Kalibrasi pH</span><span className="metricIcon">📊</span></div><div className="metric" id="phStatus" style={{fontSize:"17px"}}>Menunggu</div><div className="sub" id="phVolt">Kalibrasi buffer 4.01–9.18 · validasi tanah tetap diperlukan</div></article>
          <article className="card"><div className="metricHead"><span>Output Fuzzy Pompa</span><span className="metricIcon">🚿</span></div><div className="metric" id="pumpFuzzy">--<span className="unit"> detik</span></div><div className="sub">Durasi rekomendasi Sugeno</div></article>
          <article className="card"><div className="metricHead"><span>Output Fuzzy Kipas</span><span className="metricIcon">🌀</span></div><div className="metric" id="fanFuzzy">--<span className="unit"> detik</span></div><div className="sub">Durasi rekomendasi Sugeno</div></article>
          <article className="card"><div className="metricHead"><span>Output Fuzzy Pompa pH</span><span className="metricIcon">🧪</span></div><div className="metric" id="phPumpFuzzy">--<span className="unit"> gram</span></div><div className="sub" id="phPumpFuzzyHint">Estimasi massa per pulsa Sugeno</div></article>
          <article className="card"><div className="metricHead"><span>Kebutuhan Lampu (Fuzzy)</span><span className="metricIcon">💡</span></div><div className="metric" id="lampFuzzy">--<span className="unit"> %</span></div><div className="sub" id="lampFuzzyHint">Menunggu pembacaan LDR</div></article>
        </section>

        <div className="sectionTitle">Kontrol Aktuator</div>
        <section className="actGrid">
          <article className="card act">
            <div className="actTop"><div className="actName">Pompa Air</div><div className="actEmoji">🚿</div></div>
            <div className="actState"><span className="stateLamp" id="pumpLamp"></span><span className="stateText" id="pumpState">OFF</span><span className="status" id="pumpModeBadge">OTOMATIS</span></div>
            <div className="modeLabel">Pilih mode pengoperasian</div>
            <div className="seg"><button id="pumpAuto" onClick={() => window.setMode('pump','auto')}>AUTO</button><button id="pumpManual" onClick={() => window.setMode('pump','manual')}>MANUAL</button></div>
            <div className="manual"><div className="switchInfo"><span className="switchTitle">Kontrol Manual</span><span className="switchCaption" id="pumpSwitchText">OFF · pilih mode MANUAL</span></div><label className="toggle"><input type="checkbox" id="pumpSwitch" onChange={(e) => window.setManualSwitch('pump',e.target.checked)} /><span className="slider"></span></label></div>
            <div className="hint" id="pumpHint">Pompa dikendalikan otomatis oleh fuzzy berdasarkan kelembapan tanah.</div>
          </article>
          <article className="card act">
            <div className="actTop"><div className="actName">Kipas Pendingin</div><div className="actEmoji">🌀</div></div>
            <div className="actState"><span className="stateLamp" id="fanLamp"></span><span className="stateText" id="fanState">OFF</span><span className="status" id="fanModeBadge">OTOMATIS</span></div>
            <div className="modeLabel">Pilih mode pengoperasian</div>
            <div className="seg"><button id="fanAuto" onClick={() => window.setMode('fan','auto')}>AUTO</button><button id="fanManual" onClick={() => window.setMode('fan','manual')}>MANUAL</button></div>
            <div className="manual"><div className="switchInfo"><span className="switchTitle">Kontrol Manual</span><span className="switchCaption" id="fanSwitchText">OFF · pilih mode MANUAL</span></div><label className="toggle"><input type="checkbox" id="fanSwitch" onChange={(e) => window.setManualSwitch('fan',e.target.checked)} /><span className="slider"></span></label></div>
            <div className="hint" id="fanHint">Kipas dikendalikan otomatis oleh fuzzy berdasarkan suhu DHT22.</div>
          </article>
          <article className="card act">
            <div className="actTop"><div className="actName">Pompa Larutan pH</div><div className="actEmoji">🧪</div></div>
            <div className="actState"><span className="stateLamp" id="phpumpLamp"></span><span className="stateText" id="phpumpState">OFF</span><span className="status warn" id="phpumpModeBadge">MANUAL</span></div>
            <div className="modeLabel">Pilih mode pengoperasian</div>
            <div className="seg"><button id="phpumpAuto" onClick={() => window.setMode('phpump','auto')}>AUTO</button><button id="phpumpManual" onClick={() => window.setMode('phpump','manual')}>MANUAL</button></div>
            <div className="manual"><div className="switchInfo"><span className="switchTitle">Kontrol Manual</span><span className="switchCaption" id="phpumpSwitchText">OFF · kontrol manual</span></div><label className="toggle"><input type="checkbox" id="phpumpSwitch" onChange={(e) => window.setManualSwitch('phpump',e.target.checked)} /><span className="slider"></span></label></div>
            <div className="hint" id="phpumpHint">AUTO terkunci. Tentukan larutan pH-up atau pH-down, target tanaman, dan dosis terlebih dahulu.</div>
          </article>
          <article className="card act">
            <div className="actTop"><div className="actName">Lampu Tanaman</div><div className="actEmoji">💡</div></div>
            <div className="actState"><span className="stateLamp" id="lampLamp"></span><span className="stateText" id="lampState">OFF</span><span className="status warn" id="lampModeBadge">MANUAL</span></div>
            <div className="modeLabel">Pilih mode pengoperasian</div>
            <div className="seg"><button id="lampAuto" onClick={() => window.setMode('lamp','auto')}>AUTO</button><button id="lampManual" onClick={() => window.setMode('lamp','manual')}>MANUAL</button></div>
            <div className="manual"><div className="switchInfo"><span className="switchTitle">Kontrol Manual</span><span className="switchCaption" id="lampSwitchText">OFF · kontrol manual</span></div><label className="toggle"><input type="checkbox" id="lampSwitch" onChange={(e) => window.setManualSwitch('lamp',e.target.checked)} /><span className="slider"></span></label></div>
            <div className="hint" id="lampHint">AUTO memakai fuzzy LDR: lampu menyala saat kebutuhan cahaya tinggi dan padam saat cahaya cukup.</div>
          </article>
        </section>

        <div className="footer">SMART FARMING · ESP32 · FUZZY SUGENO<br/>Data diperbarui otomatis setiap 2 detik · Hubungkan HP ke Wi-Fi ESP32</div>
      </div>
      <div className="toast" id="toast">Perintah dikirim</div>
    </>
  );
}
