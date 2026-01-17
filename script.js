// 1. 定義一個顯示時間的功能
function updateTime() {
    const now = new Date(); // 抓取電腦現在時間
    const timeString = now.toLocaleTimeString(); // 轉成文字格式
    
    // 找到 ID 是 "clock" 的標籤，把內容換成現在時間
    document.getElementById('clock').innerText = timeString;
}

// 2. 定義切換模式的功能
function toggleTheme() {
    // 幫 body 標籤 新增或移除 "dark-mode" 這個 class
    document.body.classList.toggle('dark-mode');
    
    // 順便改一下狀態文字
    const statusLabel = document.getElementById('status');
    if (document.body.classList.contains('dark-mode')) {
        statusLabel.innerText = "夜間戰鬥模式";
        statusLabel.style.color = "blue";
    } else {
        statusLabel.innerText = "日間標準模式";
        statusLabel.style.color = "green";
    }
}

// 3. 讓時鐘每 1000 毫秒 (1秒) 更新一次
setInterval(updateTime, 1000);

// 一進來先執行一次，才不會還要等一秒
updateTime();
const container = document.getElementById('bubble-container');
const bubbles = []; // 用來存放所有泡泡資料的陣列 (像是資料庫)
const numBubbles = 30; // 設定要產生幾顆泡泡

// 1. 初始化：製造機器人泡泡
for(let i = 0; i < numBubbles; i++) {
    const div = document.createElement('div'); // 在記憶體中創造一個 div
    div.classList.add('bubble'); // 貼上 .bubble 標籤
    
    // 隨機大小 (60px ~ 120px)
    const size = Math.random() * 60 + 60;
    div.style.width = `${size}px`;
    div.style.height = `${size}px`;

    // 隨機起始位置 (要扣掉大小，確保不會生在牆壁外)
    let x = Math.random() * (window.innerWidth - size);
    let y = Math.random() * (window.innerHeight - size);

    // 隨機速度向量 (-2 到 +2 之間)
    // 這決定了它往哪個方向飛，以及飛多快
// 修正後：讓範圍變成 -0.5 到 +0.5
// Math.random() 是 0 ~ 1
// 減去 0.5 後，變成 -0.5 ~ +0.5 (這樣就有左有右了)
    let dx = (Math.random() - 0.5) * 2; 
    let dy = (Math.random() - 0.5) * 2;

    // 把這個泡泡放到 HTML 容器裡
    container.appendChild(div);

    // 把泡泡的所有資料存起來，給等一下的迴圈用
    bubbles.push({
        element: div, // DOM 元素本身
        x: x, y: y,   // 目前位置
        dx: dx, dy: dy, // 速度向量
        size: size    // 尺寸
    });
}

// 2. 動畫主迴圈 (Animation Loop) - 這裡就是引擎的核心
function animate() {
    // 針對每一顆泡泡，更新它的狀態
    bubbles.forEach(b => {
        // --- 更新位置 (位移 = 速度 * 時間) ---
        b.x += b.dx;
        b.y += b.dy;

        // --- 碰撞偵測 (Collision Detection) ---
        // 如果 (x座標 + 自身寬度) 超過視窗總寬度，或是 x座標小於0 (撞左牆)
        if (b.x + b.size > window.innerWidth || b.x < 0) {
            b.dx = -b.dx; // X軸速度反向 (反彈)
        }
        // 如果撞上下牆
        if (b.y + b.size > window.innerHeight || b.y < 0) {
            b.dy = -b.dy; // Y軸速度反向 (反彈)
        }

        // --- 更新畫面 (Render) ---
        // 把計算完的新座標，寫入 CSS
        b.element.style.left = `${b.x}px`;
        b.element.style.top = `${b.y}px`;
    });

    // 告訴瀏覽器：「下一幀畫面還要執行這個 animate 函式」
    // 這會形成一個無限迴圈，通常每秒跑 60 次，非常流暢
    requestAnimationFrame(animate);
}

// 啟動引擎！
animate();

// ================= 新增：YouTube 音樂控制邏輯 =================

// 1. 設定您想播放的 YouTube 影片 ID
// 例如影片網址是：https://www.youtube.com/watch?v=jfKfPfyJRdk
// ID 就是 "jfKfPfyJRdk" (等號後面的那串)
var youtubeVideoID = "COGXH8sZZ2k"; // <--- 這裡換成您喜歡的音樂 ID

var player;
var isMusicPlaying = false;
const musicBtn = document.getElementById("musicBtn");

// 2. 載入 YouTube IFrame API 程式庫
var tag = document.createElement('script');
tag.src = "https://www.youtube.com/iframe_api";
var firstScriptTag = document.getElementsByTagName('script')[0];
firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);

// 3. 當 API 準備好時，建立播放器
function onYouTubeIframeAPIReady() {
    player = new YT.Player('youtube-player', {
        height: '0', // 高度 0，隱藏起來
        width: '0',  // 寬度 0
        videoId: youtubeVideoID,
        playerVars: {
            'autoplay': 0,      // 不自動播放
            'controls': 0,      // 不顯示控制列
            'loop': 1,          // 循環播放 (注意：YouTube loop 需要 playlist 參數配合，下面會處理)
            'playlist': youtubeVideoID // 這是 YouTube loop 的怪癖，必須重複 ID
        },
        events: {
            'onReady': onPlayerReady
        }
    });
}

// 4. 播放器準備好後的動作
function onPlayerReady(event) {
    console.log("YouTube 音樂準備就緒！");
    // 您可以在這裡設定音量 (0-100)
    event.target.setVolume(50);
}

// 5. 按鈕控制功能
function toggleMusic() {
    if (!player || !player.playVideo) {
        alert("音樂還在載入中，請稍後...");
        return;
    }

    if (isMusicPlaying) {
        player.pauseVideo();
        musicBtn.innerText = "🔇"; // 靜音符號
        musicBtn.style.backgroundColor = "#ffdddd";
    } else {
        player.playVideo();
        musicBtn.innerText = "🎵"; // 音樂符號
        musicBtn.style.backgroundColor = "#ddffdd";
    }
    isMusicPlaying = !isMusicPlaying;
}