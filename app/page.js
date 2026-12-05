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
      :root{--bg:#0b1712;--panel:#14251d;--panel2:#1b3026;--line:#294638;--text:#edf7ef;--muted:#9db5a5;--green:#65d98b;--green2:#1e9b59;--orange:#ffbe62;--red:#ff7777;--blue:#77c8ef;--shadow:0 12px 35px #0005}
      *{box-sizing:border-box}body{margin:0;background:radial-gradient(ellipse at top right,#1e4935 0,#0b1712 48%,#08110d 100%);color:var(--text);font-family:Inter,ui-sans-serif,system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;min-height:100vh}
      .wrap{max-width:1100px;margin:auto;padding:22px 16px 42px}.top{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:22px}.brand{display:flex;align-items:center;gap:12px}.logo{width:48px;height:48px;border-radius:16px;background:linear-gradient(145deg,#8af0a7,#238b55);display:grid;place-items:center;color:#082012;font-size:25px;box-shadow:0 8px 25px #38bb7040}.eyebrow{font-size:11px;letter-spacing:2px;color:var(--green);font-weight:800;text-transform:uppercase}.brand h1{font-size:22px;margin:2px 0 0;letter-spacing:-.6px}.online{border:1px solid var(--line);background:#14281e;padding:9px 12px;border-radius:999px;font-size:12px;color:var(--muted);white-space:nowrap}.dot{display:inline-block;width:8px;height:8px;background:var(--green);border-radius:50%;margin-right:7px;box-shadow:0 0 10px #65d98b}
      .hero{background:linear-gradient(120deg,#1c4b34,#173325 65%,#172a21);border:1px solid #356748;border-radius:24px;padding:22px;box-shadow:var(--shadow);display:flex;justify-content:space-between;align-items:center;gap:14px;margin-bottom:20px}.hero h2{font-size:23px;margin:0 0 6px}.hero p{margin:0;color:#bdd6c5;font-size:13px;line-height:1.6}.heroIcon{font-size:48px;opacity:.95}.sectionTitle{font-size:15px;margin:22px 2px 12px;color:#d9ecdf;font-weight:750;letter-spacing:.2px}.grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}.card{background:linear-gradient(160deg,#172b21,#112019);border:1px solid var(--line);border-radius:18px;padding:16px;box-shadow:var(--shadow);min-width:0}.metricHead{display:flex;justify-content:space-between;align-items:center;gap:8px;color:var(--muted);font-size:12px}.metricIcon{font-size:20px}.metric{font-size:29px;font-weight:800;letter-spacing:-1px;margin:14px 0 3px}.unit{font-size:13px;color:var(--muted);font-weight:600}.sub{font-size:11px;color:var(--muted);margin-top:7px;overflow-wrap:anywhere}.bar{height:7px;background:#263d30;border-radius:20px;overflow:hidden;margin-top:13px}.bar>i{display:block;height:100%;width:0;background:linear-gradient(90deg,#2fa565,#9be6a7);border-radius:20px;transition:width .3s}.status{font-size:11px;padding:5px 8px;border-radius:999px;background:#203b2b;color:#9de8b4;font-weight:700}.status.warn{background:#47351d;color:#ffd38e}.status.bad{background:#472424;color:#ffaaaa}
      .actGrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}.act{padding:19px}.actTop{display:flex;justify-content:space-between;align-items:center}.actName{font-size:17px;font-weight:800}.actEmoji{font-size:28px}.actState{display:flex;align-items:center;gap:9px;margin:18px 0}.stateLamp{width:12px;height:12px;border-radius:50%;background:#53645a}.stateLamp.on{background:var(--green);box-shadow:0 0 14px #65d98b}.stateText{font-size:20px;font-weight:850}.modeLabel{font-size:11px;color:var(--muted);margin-bottom:8px}.seg{display:flex;gap:6px;background:#0b1711;padding:5px;border-radius:12px;border:1px solid #294638}.seg button{flex:1;border:0;background:transparent;color:var(--muted);padding:10px 8px;border-radius:9px;font-weight:750;font-size:12px;cursor:pointer}.seg button.active{background:#286c43;color:#effff2;box-shadow:0 3px 10px #0003}.manual{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:12px;padding:12px 13px;border:1px solid var(--line);border-radius:13px;background:#0d1c14}.switchInfo{display:flex;flex-direction:column;gap:4px;min-width:0}.switchTitle{font-size:12px;font-weight:800;color:#d8eade}.switchCaption{font-size:11px;color:var(--muted);line-height:1.4}.toggle{position:relative;display:inline-block;width:56px;height:32px;flex:0 0 56px}.toggle input{opacity:0;width:0;height:0;position:absolute}.slider{position:absolute;inset:0;cursor:pointer;background:#46564b;border:1px solid #617466;border-radius:999px;transition:.2s}.slider:before{content:"";position:absolute;width:24px;height:24px;left:3px;top:3px;background:#f2f7f3;border-radius:50%;transition:.2s;box-shadow:0 2px 5px #0005}.toggle input:checked+.slider{background:linear-gradient(135deg,#21894e,#36b86a);border-color:#51d17e}.toggle input:checked+.slider:before{transform:translateX(24px)}.toggle input:disabled+.slider{opacity:.45;cursor:not-allowed}.toggle input:focus-visible+.slider{outline:2px solid var(--green);outline-offset:3px}.hint{font-size:11px;line-height:1.5;color:var(--muted);margin:10px 1px 0}.footer{color:#789282;text-align:center;font-size:11px;margin-top:23px;line-height:1.7}.toast{position:fixed;left:50%;bottom:22px;transform:translate(-50%,20px);opacity:0;background:#e5fff0;color:#12301f;padding:11px 16px;border-radius:12px;font-size:13px;font-weight:750;box-shadow:var(--shadow);transition:.25s;pointer-events:none}.toast.show{opacity:1;transform:translate(-50%,0)}button:focus-visible{outline:2px solid var(--green);outline-offset:2px}
      @media(max-width:780px){.grid{grid-template-columns:repeat(2,minmax(0,1fr))}.wrap{padding:16px 12px 32px}.hero{padding:18px}.hero h2{font-size:20px}}
      @media(max-width:480px){.brand h1{font-size:18px}.logo{width:42px;height:42px}.online{font-size:10px;padding:8px}.actGrid{grid-template-columns:1fr}.metric{font-size:25px}.card{padding:14px}.heroIcon{font-size:38px}}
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
