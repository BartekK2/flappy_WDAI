const assetsPath = "./assets/assets/"

let canvas;
let context;
const canvasWidth = 288;
const canvasHeight = 512;

const birdWidth = 34;
const birdHeight = 24;
let birdX = canvasWidth/8;
let birdY = canvasHeight/2;
let birdImages=[];
let birdImage;
let birdImage2;
let birdImage3;

let bird={
    x: birdX,
    y: birdY,
    width: birdWidth,
    height: birdHeight,
    velocityY: 0,
    jumpStrenght:3,
    angle:0
};
const gravityMultiplayer = 0.009;

let pipes = [];
let pipeWidth=52;
let pipeHeight=320;
let pipeX = canvasWidth;
let pipeY = 0;
let topPipeImg;
let bottomPipeImg;
let velocityX=3;

let translationX=0;

let obstacleHit=false;
let gameOver = false;
let started = false;
let score = 0;
let UI = {};
let groundImage;
let scoreSaved=false;

let lastTime = 0;


const hitSound = new Audio(`${assetsPath}Sound Efects/hit.wav`);
const dieSound = new Audio(`${assetsPath}Sound Efects/die.wav`);


window.onload = function(){
    canvas=document.getElementById("flappy");
    canvas.width = canvasWidth;
    canvas.height = canvasHeight;
    context=canvas.getContext("2d");

    birdImage=new Image();
    birdImage.src=`${assetsPath}Flappy_Bird/yellowbird-downflap.png`;
    birdImage2=new Image();
    birdImage2.src=`${assetsPath}Flappy_Bird/yellowbird-midflap.png`;
    birdImage3=new Image();
    birdImage3.src=`${assetsPath}Flappy_Bird/yellowbird-upflap.png`;
    birdImages = [birdImage, birdImage2, birdImage3]; 
    
    birdImage.onload = function(){
        context.drawImage(birdImage,bird.x,bird.y,bird.width,bird.height)
    }
    topPipeImg=new Image();
    topPipeImg.src = `${assetsPath}Flappy_Bird/pipe-green-top.png`;
    
    bottomPipeImg=new Image();
    bottomPipeImg.src = `${assetsPath}Flappy_Bird/pipe-green-bot.png`;
    groundImage = new Image();
    groundImage.src = `${assetsPath}Flappy_Bird/base.png`
    preLoadUI();
    requestAnimationFrame((time) => update(time));
    setInterval(placePipe,1200);
    document.addEventListener("keydown",handleButtons)
}

function handleButtons(){
    if(started && !gameOver && !obstacleHit){
        bird.velocityY=bird.jumpStrenght
        return;
    }
    if(!started){
        started=true;
        scoreSaved=false;
        return;
    }
    if(started && gameOver){
        pipes = [];
        bird.x=birdX;
        bird.y=birdY;
        bird.velocityY=0;
        score=0;
        translationX=0;
        gameOver=false;
        obstacleHit=false;
    }
}

function update(currentTime){
    requestAnimationFrame((time) => update(time));
    const delta = (currentTime - lastTime) / 1000;
    lastTime = currentTime;

    context.clearRect(0,0,canvas.width,canvas.height);

    if(!started){
        context.drawImage(UI["message"],canvas.width/2-184/2,canvasHeight/2-267/2, 184, 267);
        return;
    }
    drawBird();

    for(let i = 0; i < pipes.length; i++){
        let pipe = pipes[i];
        context.drawImage(pipe.img, pipe.x, pipe.y, pipe.width, pipe.height);

        if(!obstacleHit && !gameOver){
            pipe.x -= velocityX * delta * 60; 
            if(!pipe.passed && bird.x > pipe.x + pipeWidth){
                score += 1;
                pipe.passed = true;
            }

            if(detectCollision(pipe)){
                obstacleHit = true;
                hitSound.play();
            }
        }


    }
    if(!gameOver){
        bird.velocityY -= 9.81 * gravityMultiplayer * delta * 60;
        bird.y -= bird.velocityY * delta * 60;
    }

    if(bird.y > canvas.height-50){
        gameOver = true;
        dieSound.play();
    }
    while(pipes.length > 0 && pipes[0].x + pipeWidth < 0){
        pipes.shift();
    }

    if(!obstacleHit&&!gameOver){
        translationX += velocityX * delta * 60;
    }

    for(let i = 0; i < Math.ceil(canvasWidth / 336) + 1; i++){
        context.drawImage(groundImage,336 * i - translationX % canvasWidth,canvasHeight - 30,336,112);
    }

    drawScore();
    if(gameOver){
        drawGameOver(); 
    }
}



function placePipe(){
    if(gameOver || !started || obstacleHit){
        return false;
    }
    let randomY=Math.random()*(pipeHeight/2);
    let openingSpace = bird.width+Math.random()*100+50;
    let topPipe={
        img: topPipeImg,
        x: pipeX,
        y: pipeY-randomY,
        width: pipeWidth,
        height: pipeHeight-openingSpace/2,
        passed:false
    };
    let bottomPipe={
        img: bottomPipeImg,
        x: pipeX,
        y: (pipeY-randomY)+pipeHeight+openingSpace/2,
        width: pipeWidth,
        height: pipeHeight,
        passed:true
    };
    pipes.push(topPipe);
    pipes.push(bottomPipe);
}

function detectCollision(pipe){
    return bird.x < pipe.x + pipeWidth &&
    bird.x + bird.width > pipe.x &&
    bird.y < pipe.y + pipe.height &&
    bird.y + bird.height > pipe.y;
}

function preLoadUI(){
    for(let i=0; i<10; i++){
        let img = new Image();
        img.src = `${assetsPath}UI/Numbers/${String(i)}.png`;
        UI[String(i)]=img;
    }
    let gameOverImage=new Image();
    gameOverImage.src=`${assetsPath}/UI/gameover.png`;
    UI["gameover"]=gameOverImage;
    let messageImage=new Image();
    messageImage.src=`${assetsPath}/UI/message.png`;
    UI["message"]=messageImage;
}

function drawScore(){
    const str = String(score );
    for (let i = 0; i < str.length; i++) {
        context.drawImage(UI[str[str.length-1-i]], canvasWidth-40-26*i,20, 24, 36);
    }
}

function drawGameOver(){
    let scores = JSON.parse(localStorage.getItem("scores"));
    let topScore = scores? String(scores[0]>score? scores[0]: score): String(score);
    context.drawImage(UI["gameover"],canvasWidth/2-192/2 ,canvasHeight/2-42/2 )
    context.fillText(`Najlepszy wynik: ${topScore}`, canvasWidth/2-192/4, canvasHeight/2+50);
    context.fillText(`Aktualny wynik: ${String(score)}`, canvasWidth/2-192/4, canvasHeight/2+70);
    context.fillText("Wciśnij dowolny przycisk by zagrać ponownie", canvasWidth/2-192/4-50, canvasHeight/2+90);
    if(!scoreSaved){
        saveScore(score);
        scoreSaved=true;
    }
}

function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
}
function lerp(a, b, t) {
    return a + (b - a) * t;
}
function drawBird(){
    context.save();
    context.translate(bird.x, bird.y);
    const angle = lerp(bird.angle,clamp(-bird.velocityY*10,-70,70) * Math.PI / 180,0.1);
    bird.angle=angle;
    context.rotate(angle);
    console.log(birdImages[1]);
    if(!gameOver){
        context.drawImage(birdImages[Math.floor(lastTime/50)%3],0,0,bird.width,bird.height)
    }
    else{
        context.drawImage(birdImage,0,0,bird.width,bird.height)
    }
    context.restore();
}

function saveScore(score) {
    let scores = JSON.parse(localStorage.getItem("scores")) || [];
    scores.push(score);
    scores.sort((a, b) => b - a);
    scores = scores.slice(0, 5);
    localStorage.setItem("scores", JSON.stringify(scores));
}
