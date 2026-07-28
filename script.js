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
// ======================
// Part 2 - 그래프 & 자동 실행
// ======================

function drawGraph(){

    ctx.clearRect(0,0,canvas.width,canvas.height);

    if(history.length<2) return;

    const max=Math.max(...history);
    const min=Math.min(...history);

    const range=(max-min)||1;

    ctx.strokeStyle="#3b82f6";
    ctx.lineWidth=3;
    ctx.beginPath();

    history.forEach((value,index)=>{

        const x=index*(canvas.width/(history.length-1));

        const y=canvas.height-20-
            ((value-min)/range)*(canvas.height-40);

        if(index===0){
            ctx.moveTo(x,y);
        }else{
            ctx.lineTo(x,y);
        }

    });

    ctx.stroke();

    // 최고점 표시
    ctx.fillStyle="#22c55e";
    ctx.beginPath();
    ctx.arc(
        canvas.width-10,
        canvas.height-20-
        ((history[history.length-1]-min)/range)*(canvas.height-40),
        5,
        0,
        Math.PI*2
    );
    ctx.fill();

}

async function autoPlay(count){

    playBtn.disabled=true;

    auto10.disabled=true;
    auto100.disabled=true;
    auto1000.disabled=true;

    for(let i=0;i<count;i++){

        playOne();

        // 화면이 멈추지 않도록
        if(count<=1000){
            await new Promise(r=>setTimeout(r,10));
        }else if(i%200===0){
            await new Promise(r=>setTimeout(r,0));
        }

    }

    playBtn.disabled=false;

    auto10.disabled=false;
    auto100.disabled=false;
    auto1000.disabled=false;

}

auto10.onclick=()=>autoPlay(10);

auto100.onclick=()=>autoPlay(100);

auto1000.onclick=()=>autoPlay(1000);

drawGraph();
// ======================
// Part 3 - 저장 & 통계
// ======================

// 저장
function saveGame(){
    localStorage.setItem("money-game-save", JSON.stringify({
        money,
        turns,
        best,
        lowest,
        history
    }));
}

// 불러오기
function loadGame(){
    const data = localStorage.getItem("money-game-save");
    if(!data) return;

    try{
        const save = JSON.parse(data);

        money = save.money ?? 10000;
        turns = save.turns ?? 0;
        best = save.best ?? 10000;
        lowest = save.lowest ?? 10000;
        history = save.history ?? [10000];

        updateUI();
        drawGraph();

    }catch(e){}
}

// 기존 playOne을 감싸 저장 기능 추가
const originalPlayOne = playOne;

playOne = function(){
    originalPlayOne();
    saveGame();
};

// 기존 리셋도 저장
const originalReset = resetBtn.onclick;

resetBtn.onclick = ()=>{
    originalReset();
    saveGame();
};

// 10000회 자동 버튼 만들기
const auto10000 = document.createElement("button");
auto10000.textContent = "💥 10000회";
auto10000.style.background = "#8b5cf6";
auto10000.style.color = "white";

document.querySelector(".buttons").appendChild(auto10000);

auto10000.onclick = async ()=>{
    playBtn.disabled = true;

    for(let i=0;i<10000;i++){

        // 소리는 너무 많아서 생략
        turns++;

        if(Math.random()<0.5){
            money*=2;
            if(money>best) best=money;
        }else{
            money/=2;
            if(money<lowest) lowest=money;
        }

        history.push(money);

        if(i%200===0){
            updateUI();
            drawGraph();
            await new Promise(r=>setTimeout(r,0));
        }
    }

    updateUI();
    drawGraph();
    saveGame();

    playBtn.disabled = false;
};

loadGame();
