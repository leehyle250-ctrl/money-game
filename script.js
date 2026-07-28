// ======================
// Money Simulator v1
// ======================

let money = 10000;
let turns = 0;
let best = 10000;
let lowest = 10000;

let history = [money];

const moneyText = document.getElementById("money");
const turnsText = document.getElementById("turns");
const bestText = document.getElementById("best");
const lowestText = document.getElementById("lowest");
const resultText = document.getElementById("resultText");
const log = document.getElementById("log");

const playBtn = document.getElementById("playBtn");
const auto10 = document.getElementById("auto10");
const auto100 = document.getElementById("auto100");
const auto1000 = document.getElementById("auto1000");
const resetBtn = document.getElementById("resetBtn");

const canvas = document.getElementById("graph");
const ctx = canvas.getContext("2d");

function format(v){
    return Math.round(v).toLocaleString() + "원";
}

function updateUI(){

    moneyText.textContent = format(money);
    turnsText.textContent = turns;
    bestText.textContent = format(best);
    lowestText.textContent = format(lowest);

}

function addLog(text){

    const line = document.createElement("div");

    line.textContent = text;

    log.prepend(line);

    while(log.children.length > 250){
        log.removeChild(log.lastChild);
    }

}

function coinSound(){

    try{

        const audio = new (window.AudioContext || window.webkitAudioContext)();

        const osc = audio.createOscillator();

        const gain = audio.createGain();

        osc.type = "triangle";

        osc.frequency.value = 900;

        osc.connect(gain);

        gain.connect(audio.destination);

        gain.gain.setValueAtTime(0.05,audio.currentTime);

        gain.gain.exponentialRampToValueAtTime(
            0.0001,
            audio.currentTime + 0.08
        );

        osc.start();

        osc.stop(audio.currentTime + 0.08);

    }catch(e){}

}

function flash(color){

    moneyText.style.color = color;

    setTimeout(()=>{
        moneyText.style.color="#4ade80";
    },180);

}

function playOne(){

    coinSound();

    turns++;

    if(Math.random()<0.5){

        money*=2;

        if(money>best) best=money;

        resultText.textContent="🟢 두 배!";

        flash("#00ff88");

        addLog("🟢 x2 → "+format(money));

    }else{

        money/=2;

        if(money<lowest) lowest=money;

        resultText.textContent="🔴 절반";

        flash("#ff6666");

        addLog("🔴 ÷2 → "+format(money));

    }

    history.push(money);

    drawGraph();

    updateUI();

}

playBtn.onclick = playOne;

resetBtn.onclick = ()=>{

    money=10000;

    turns=0;

    best=10000;

    lowest=10000;

    history=[money];

    log.innerHTML="";

    resultText.textContent="";

    drawGraph();

    updateUI();

};

updateUI();
