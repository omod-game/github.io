
document.addEventListener("DOMContentLoaded", () => {

  // ==========================================
  // 1. HTML要素取得
  // ==========================================

  const $ = (id) => document.getElementById(id);

  const gameScreen = $("centurycyclememoria-game-screen");
  const bgImage = $("centurycyclememoria-bg-image");
  const charImage = $("centurycyclememoria-char-image");
  const textBox = $("centurycyclememoria-text");
  const overlay = $("centurycyclememoria-overlay");
  const nameBox = $("centurycyclememoria-name");
  const choiceContainer = $("choice-container");
  const textboxWrapper = $("centurycyclememoria-textbox-wrapper");

  const menuButton = $("menu-button");
  const menuPanel = $("menu-panel");
  const saveButton = $("save-button");
  const loadButton = $("load-button");
  const menuClose = $("menu-close");
  const menuHome = $("menu-home");

  const logButton = $("log-button");
  const logOverlay = $("log-overlay");
  const logClose = $("log-close");
  const logContent = $("log-content");

  // 必須要素チェック
  const requiredElements = [
    gameScreen, bgImage, charImage, textBox,
    overlay, nameBox, choiceContainer, textboxWrapper
  ];

  if (requiredElements.some(el => !el)) {
    console.error("ゲーム画面のHTML要素が不足しています。IDを確認してください。");
    return;
  }

  // ==========================================
  // 2. ゲーム状態
  // ==========================================

  let currentScene = "Start";
  let currentLine = 0;

  let waitingChoice = false;
  let currentChoice = null;
  let displayedLine = false;

  const affection = {
    miku: 0,
    shizuka: 0,
    rena: 0
  };

  const logHistory = [];

  const SAVE_KEY = "centurycyclememoria-save";

  // ==========================================
  // 3. シナリオ
  // ==========================================

  const scenario = {

    // ------------------------------------------
    // 序章：転校初日
    // ------------------------------------------

    Start: [

      { text: "──闇の中、ただひとつの光が浮かんでいた。", bg: "bg_black.jpg" },
      { text: "月明かりに照らされ、桜の花びらが静かに舞う。", bg: "bg_night_sakura.jpg" },
      { text: "その夜に交わされた約束は、百年の輪を越えて──再び巡る。", bg: "bg_night_sakura.jpg", overlay: true },
      { text: "『……次こそ、君を守る』", bg: "bg_night_sakura.jpg", overlay: true },

      { text: "──そして、四月。", bg: "bg_classroom_morning.jpg" },
      { text: "「……ここが、俺の新しい日常か」", bg: "bg_classroom_morning.jpg" },
      { text: "緊張で胸が重い。それでも、期待に似たざわつきがどこか奥にある。", bg: "bg_classroom_morning.jpg" },
      { text: "黒板には『席替え』と書かれていた。", bg: "bg_classroom_morning.jpg" },
      { text: "残った席は──桜井 未来の隣だった。", bg: "bg_classroom_morning.jpg" },

      { speaker: "桜井 未来", text: "よろしくね！", bg: "bg_classroom_morning.jpg", char: "char_miku_smile.png" },
      { text: "偶然のようでいて、なぜかずっと前から決まっていた気がした。", bg: "bg_classroom_morning.jpg", char: "char_miku_dream.png", overlay: true },

      { speaker: "桜井 未来", text: "転校生なんだよね？ どこから来たの？", bg: "bg_classroom_morning.jpg", char: "char_miku_smile.png" },
      { text: "……ああ、少し遠い街から。", bg: "bg_classroom_morning.jpg" },
      { speaker: "桜井 未来", text: "へえ！ なんだか楽しみだね。クラス替えもあったし、ちょうど新しいスタートだよ", bg: "bg_classroom_morning.jpg", char: "char_miku_smile.png" },
      { text: "その言葉に、不安が少しだけ和らいだ。", bg: "bg_classroom_morning.jpg" },
      { text: "窓の外、春風に舞う桜の花びらが、未来の笑顔を一層まぶしくしていた。", bg: "bg_classroom_sakura.jpg" },

      { speaker: "桜井 未来", text: "ねえ、もしよかったら──放課後、学校案内してあげる！", bg: "bg_classroom_sakura.jpg", char: "char_miku_smile.png" },
      { text: "唐突な誘いに、胸の奥が熱くなる。", bg: "bg_classroom_sakura.jpg" },
      { text: "まるで、ずっと前から待ち望んでいた約束のように。", bg: "bg_dream_overlay.jpg", overlay: true },

      {
        choice: true,
        text: "未来の案内をどうする？",
        options: [
          {
            text: "未来と一緒に学校を見て回る",
            next: "library_intro",
            affection: { miku: 1 }
          },
          {
            text: "一人で校内を歩いてみたい",
            next: "self_walk"
          }
        ]
      }

    ],

    // ------------------------------------------
    // 未来と図書室へ
    // ------------------------------------------

    library_intro: [

      { text: "未来に連れられて、静かな図書室へと足を踏み入れる。", bg: "bg_library_inside.jpg" },
      { text: "本の匂いと、窓から差す夕陽の柔らかな光。時間が止まったような空気だった。", bg: "bg_library_inside.jpg" },

      { speaker: "桜井 未来", text: "ここには、よく静がいるんだよ。", bg: "bg_library_inside.jpg", char: "char_miku_smile.png" },
      { speaker: "桜井 未来", text: "本に夢中になってて、声をかけても気づかないことがあるくらい。", bg: "bg_library_inside.jpg", char: "char_miku_smile.png" },

      { text: "未来が静かに笑う。その声音が妙に懐かしく感じた。", bg: "bg_library_inside.jpg" },
      { text: "……静かに本をめくる姿が、容易に想像できた。", bg: "bg_library_inside.jpg" },
      { text: "その時、窓の外に見えた桜の影が一瞬、過去の光景と重なった気がした。", bg: "bg_library_inside.jpg", overlay: true, goto: "library_First" }

    ],

    // ------------------------------------------
    // 一人で校内を歩く
    // ------------------------------------------

    self_walk: [

      { text: "一人で校内を歩いてみることにした。", bg: "bg_school_corridor_noon.jpg" },
      { text: "静かな廊下を歩いていると、ふと開いたドアの奥で、本を読んでいる少女の姿が目に入る。", bg: "bg_library_inside.jpg" },
      { text: "──おそらく、未来が言っていた『静』だろう。", bg: "bg_library_inside.jpg" },

      { speaker: "？？？", text: "……あ、えっと……転校生……？", bg: "bg_library_inside.jpg", char: "char_shizuka_shy.png" },
      { text: "彼女は本を抱え、少しだけ微笑んだ。", bg: "bg_library_inside.jpg" },
      { speaker: "白石 静", text: "この場所、落ち着くでしょ。……昔から、好きなの。", bg: "bg_library_inside.jpg", char: "char_shizuka_smile.png" },
      { text: "『昔から』──その言葉に小さく違和感を覚えた。", bg: "bg_library_inside.jpg", overlay: true, goto: "library_First" }

    ],

    // ------------------------------------------
    // 共通：生徒会室・玲奈登場
    // ------------------------------------------

    library_First: [

      { text: "図書室を後にし、やがて生徒会室の前に立つ。", bg: "bg_council_door.jpg" },
      { speaker: "桜井 未来", text: "ここは玲奈がよくいるところ。生徒会長なんだ。", bg: "bg_council_door.jpg", char: "char_miku_smile.png" },
      { text: "扉の奥からは、誰かが書類をめくる音がかすかに聞こえた。", bg: "bg_council_door.jpg" },
      { speaker: "桜井 未来", text: "真面目でしっかりしてるけど……ちょっと厳しいところもあるかな。", bg: "bg_council_door.jpg", char: "char_miku_smile.png" },

      { text: "その直後、扉が開き、凛とした声が響く。", bg: "bg_council_inside_evening.jpg" },
      { speaker: "白石 玲奈", text: "案内中かしら？ 転校生、あなたね。ルールは守ること。……それがこの学校の基本よ。", bg: "bg_council_inside_evening.jpg", char: "char_rena_cool.png" },
      { text: "その瞳に射抜かれるような感覚が走る。", bg: "bg_council_inside_evening.jpg" },
      { speaker: "桜井 未来", text: "ほらね、ちょっと厳しいでしょ。でも頼りになるんだよ。", bg: "bg_council_inside_evening.jpg", char: "char_miku_smile.png" },
      { speaker: "白石 玲奈", text: "……歓迎するわ。ただし、ここで過ごすなら覚悟を持ちなさい。", bg: "bg_council_inside_evening.jpg", char: "char_rena_serious.png" },
      { text: "その言葉が、なぜか胸に引っかかった。まるで、前にも同じことを言われたような……。", bg: "bg_council_inside_evening.jpg", overlay: true },

      { text: "案内はひと通り終わり、気づけば夕暮れ時になっていた。", bg: "bg_school_corridor_evening.jpg" },
      { speaker: "桜井 未来", text: "最後に……特別な場所、見せてあげる！", bg: "bg_school_corridor_evening.jpg", char: "char_miku_smile.png" },
      { text: "未来に手を引かれ、階段を上る。", bg: "bg_school_stairs_evening.jpg" },
      { text: "扉を開けた先に広がっていたのは──", bg: "bg_rooftop_evening.jpg" },
      { text: "茜色の空と、遠くに見える街並み。", bg: "bg_rooftop_evening.jpg" },

      { speaker: "桜井 未来", text: "ここ、私のお気に入りなんだ。嫌なことがあっても……ここに来ると落ち着くの。", bg: "bg_rooftop_evening.jpg", char: "char_miku_smile.png" },
      { text: "未来の横顔は、夕陽に照らされて金色に輝いていた。", bg: "bg_rooftop_evening.jpg", overlay: true },
      { text: "風が吹き抜け、桜の花びらが舞い込む。", bg: "bg_rooftop_evening.jpg" },
      { speaker: "桜井 未来", text: "ねえ……また、ここに来てくれる？", bg: "bg_rooftop_evening.jpg", char: "char_miku_blush.png" },
      { text: "その問いに、自然と頷いていた。", bg: "bg_rooftop_evening.jpg" },
      { text: "夕陽の鐘が鳴る──どこか懐かしい音色で。", bg: "bg_rooftop_evening.jpg", overlay: true },
      { text: "（ナレーション）その音は、始まりを告げる鐘──それとも、終わりを繰り返す鐘なのか。", bg: "bg_rooftop_evening.jpg" },

      {
        choice: true,
        text: "放課後、どうする？",
        options: [
          {
            text: "未来と一緒に帰る",
            next: "miku_root",
            affection: { miku: 1 }
          },
          {
            text: "図書室に寄る",
            next: "shizuka_root",
            affection: { shizuka: 1 }
          },
          {
            text: "生徒会室に寄る",
            next: "rena_root",
            affection: { rena: 1 }
          },
          {
            text: "一人で帰る",
            next: "solo_root"
          }
        ]
      }

    ],

    // ------------------------------------------
    // 未来ルート
    // ------------------------------------------

    miku_root: [

      { text: "校門を出ると、未来が少し照れたようにこちらを見た。", bg: "bg_school_gate_evening.jpg", char: "char_miku_smile.png" },
      { speaker: "桜井 未来", text: "ねえ……一緒に帰ってもいい？", bg: "bg_school_gate_evening.jpg", char: "char_miku_blush.png" },
      { text: "不思議と自然に『うん』と答えていた。", bg: "bg_street_evening.jpg" },
      { text: "並んで歩く道は、さっきよりもずっと近く感じられた。", bg: "bg_street_evening.jpg", overlay: true },

      { speaker: "桜井 未来", text: "明日も、一緒に帰れたらいいな。", bg: "bg_street_evening.jpg", char: "char_miku_blush.png" },
      { text: "その言葉に、明日が少し楽しみになった。", bg: "bg_street_evening.jpg", goto: "solo_root" }

    ],

    // ------------------------------------------
    // 静ルート
    // ------------------------------------------

    shizuka_root: [

      { text: "未来と別れ、図書室に足を運んだ。", bg: "bg_library_inside_evening.jpg" },
      { text: "夕陽に照らされる窓辺で、一人の少女が静かに本を読んでいた。", bg: "bg_library_inside_evening.jpg" },
      { speaker: "白石 静", text: "……転校生？", bg: "bg_library_inside_evening.jpg", char: "char_shizuka_shy.png" },
      { text: "本を閉じ、はにかむように微笑む彼女の姿に、不思議と落ち着きを感じた。", bg: "bg_library_inside_evening.jpg" },
      { text: "その微笑みに、どこか既視感があった。", bg: "bg_library_inside_evening.jpg", overlay: true },

      { speaker: "白石 静", text: "……もしよかったら、またここに来て。私、ここにいることが多いから。", bg: "bg_library_inside_evening.jpg", char: "char_shizuka_smile.png" },
      { text: "静かな声だった。それでも、その言葉は不思議とはっきりと耳に残った。", bg: "bg_library_inside_evening.jpg", goto: "solo_root" }

    ],

    // ------------------------------------------
    // 玲奈ルート
    // ------------------------------------------

    rena_root: [

      { text: "生徒会室の扉をノックすると、中から凛とした声が返ってきた。", bg: "bg_council_inside_evening.jpg" },
      { speaker: "白石 玲奈", text: "入っていいわよ。……転校生ね？", bg: "bg_council_inside_evening.jpg", char: "char_rena_cool.png" },
      { text: "整然と並ぶ書類と、机に座る少女の姿。", bg: "bg_council_inside_evening.jpg" },
      { speaker: "白石 玲奈", text: "私は生徒会長の白石玲奈。困ったことがあれば言いなさい。ただし、甘えは許さないわよ。", bg: "bg_council_inside_evening.jpg", char: "char_rena_serious.png" },
      { text: "その真っ直ぐな瞳に、思わず背筋が伸びる。", bg: "bg_council_inside_evening.jpg" },
      { text: "彼女の声にも……どこか懐かしさを感じた。", bg: "bg_council_inside_evening.jpg", overlay: true },

      { speaker: "白石 玲奈", text: "明日、時間があるなら生徒会室に来なさい。仕事を手伝ってもらうわ。", bg: "bg_council_inside_evening.jpg", char: "char_rena_cool.png" },
      { text: "命令のような誘いだった。それなのに、少しだけ嬉しかった。", bg: "bg_council_inside_evening.jpg", goto: "solo_root" }

    ],

    // ------------------------------------------
    // 一人で帰宅
    // ------------------------------------------

    solo_root: [

      { text: "夕暮れの鐘が、校舎に静かに響いた。", bg: "bg_school_corridor_evening.jpg" },
      { text: "その音は、始まりを告げる鐘──それとも、終わりを繰り返す鐘なのか。", bg: "bg_school_corridor_evening.jpg", overlay: true },
      { text: "胸の奥で、答えの見えないざわめきが鳴り止まなかった。", bg: "bg_school_corridor_evening.jpg" },
      { text: "──それが、『輪廻の鐘』の第一音だった。", bg: "bg_black.jpg", overlay: true },

      { text: "第一章・転校初日　完", bg: "bg_black.jpg", overlay: true }

    ]

  };

  // ==========================================
  // 4. シナリオ管理
  // ==========================================

  function getCurrentLines() {
    return scenario[currentScene] || null;
  }

  function getCurrentLineData() {
    const lines = getCurrentLines();
    return lines ? lines[currentLine] : null;
  }

  function goToScene(sceneName) {
    if (!scenario[sceneName]) {
      console.error("移動先のシーンが存在しません:", sceneName);
      return;
    }

    currentScene = sceneName;
    currentLine = 0;
    waitingChoice = false;
    currentChoice = null;
    displayedLine = false;

    renderCurrentLine();
  }

  // ==========================================
  // 5. ログ管理
  // ==========================================

  function addLog(speaker, text) {
    logHistory.push({
      speaker: speaker || null,
      text: text || ""
    });
  }

  function addChoiceLog(line, selectedIndex = -1) {
    logHistory.push({
      speaker: null,
      text: "▼ " + line.text,
      choices: line.options.map((option, index) => ({
        text: option.text,
        selected: index === selectedIndex
      }))
    });
  }

  function updateLog() {
    if (!logContent) return;

    logContent.innerHTML = "";

    logHistory.forEach(entry => {

      const div = document.createElement("div");
      div.className = "log-entry";

      if (entry.speaker) {
        const name = document.createElement("div");
        name.className = "log-speaker";
        name.textContent = entry.speaker;
        div.appendChild(name);
      }

      const text = document.createElement("div");
      text.className = "log-text";
      text.textContent = entry.text;
      div.appendChild(text);

      logContent.appendChild(div);

      if (entry.choices) {
        entry.choices.forEach(option => {
          const choice = document.createElement("div");
          choice.className = "log-choice";

          if (option.selected) {
            choice.classList.add("log-selected");
          }

          choice.textContent =
            (option.selected ? "✓ " : "　") + option.text;

          logContent.appendChild(choice);
        });
      }
    });

    logContent.scrollTop = logContent.scrollHeight;
  }

  // ==========================================
  // 6. 文章表示
  // ==========================================

  function renderCurrentLine() {

    const line = getCurrentLineData();

    if (!line) {
      console.error("シナリオの行が存在しません:", currentScene, currentLine);
      return;
    }

    // 選択肢
    if (line.choice) {
      showChoices(line);
      return;
    }

    waitingChoice = false;
    currentChoice = null;

    choiceContainer.innerHTML = "";
    choiceContainer.style.display = "none";
    textboxWrapper.style.display = "block";

    // 背景
    if (line.bg) {
      bgImage.src = line.bg;
    }

    // キャラクター
    if (line.char) {
      charImage.src = line.char;
      charImage.style.display = "block";
    } else {
      charImage.style.display = "none";
    }

    // オーバーレイ
    overlay.style.opacity = line.overlay ? "1" : "0";

    // 名前・文章
    if (line.speaker) {
      nameBox.style.display = "inline-block";
      nameBox.textContent = line.speaker;
      textBox.textContent = "「" + line.text + "」";
    } else {
      nameBox.style.display = "none";
      textBox.textContent = line.text || "";
    }

    // ログ
    addLog(line.speaker, line.text);

    displayedLine = true;
  }

  // ==========================================
  // 7. 選択肢表示
  // ==========================================

  function showChoices(line) {

    waitingChoice = true;
    currentChoice = line;
    displayedLine = false;

    textboxWrapper.style.display = "none";
    choiceContainer.innerHTML = "";
    choiceContainer.style.display = "flex";

    if (line.bg) {
      bgImage.src = line.bg;
    }

    if (line.char) {
      charImage.src = line.char;
      charImage.style.display = "block";
    } else {
      charImage.style.display = "none";
    }

    overlay.style.opacity = line.overlay ? "1" : "0";

    const prompt = document.createElement("div");
    prompt.id = "choice-prompt";
    prompt.className = "choice-prompt";
    prompt.textContent = line.text;
    choiceContainer.appendChild(prompt);

    addChoiceLog(line);

    line.options.forEach((option, index) => {

      const button = document.createElement("button");

      button.className = "scenario-choice";
      button.textContent = option.text;

      button.addEventListener("click", (event) => {
        event.stopPropagation();
        selectChoice(option, index);
      });

      choiceContainer.appendChild(button);
    });
  }

  // ==========================================
  // 8. 選択肢決定
  // ==========================================

  function selectChoice(option, selectedIndex) {

    if (!waitingChoice) return;

    const line = currentChoice;

    // 好感度加算
    if (option.affection) {
      Object.keys(option.affection).forEach(key => {
        if (Object.prototype.hasOwnProperty.call(affection, key)) {
          affection[key] += option.affection[key];
        }
      });
    }

    // ログに選択結果を反映
    const lastLog = logHistory[logHistory.length - 1];

    if (lastLog && lastLog.choices) {
      lastLog.choices.forEach((choice, index) => {
        choice.selected = index === selectedIndex;
      });
    }

    waitingChoice = false;
    currentChoice = null;

    choiceContainer.innerHTML = "";
    choiceContainer.style.display = "none";

    // nextで指定されたシーンに移動
    if (option.next) {
      goToScene(option.next);
    } else {
      // nextがなければ現在のシーンの次の文章へ
      currentLine++;
      renderCurrentLine();
    }
  }

  // ==========================================
  // 9. 通常文章の進行
  // ==========================================

  function advanceScenario() {

    if (waitingChoice) return;

    const line = getCurrentLineData();

    if (!line) return;

    // まだ表示していない場合
    if (!displayedLine) {
      renderCurrentLine();
      return;
    }

    displayedLine = false;

    // gotoが指定されていれば別シーンへ
    if (line.goto) {
      goToScene(line.goto);
      return;
    }

    // 同じシーンの次の文章へ
    currentLine++;

    // シーンの最後に到達
    if (currentLine >= scenario[currentScene].length) {
      textboxWrapper.style.display = "none";
      return;
    }

    renderCurrentLine();
  }

  // ==========================================
  // 10. クリックイベント
  // ==========================================

  gameScreen.addEventListener("click", (event) => {

    if (event.target.closest("#menu-button, #menu-panel")) return;
    if (event.target.closest("#choice-container")) return;

    if (menuPanel && menuPanel.classList.contains("show")) return;
    if (logOverlay && logOverlay.style.display === "block") return;
    if (waitingChoice) return;

    advanceScenario();
  });

  // ==========================================
  // 11. セーブ
  // ==========================================

  function saveGame() {

    const saveData = {
      currentScene,
      currentLine,
      displayedLine,
      waitingChoice,
      affection: { ...affection },
      logHistory: JSON.parse(JSON.stringify(logHistory))
    };

    localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));

    alert("ゲームをセーブしました。");
  }

  // ==========================================
  // 12. ロード
  // ==========================================

  function loadGame(showAlert = true) {

    const raw = localStorage.getItem(SAVE_KEY);

    if (!raw) {
      if (showAlert) alert("セーブデータがありません。");
      return false;
    }

    try {

      const data = JSON.parse(raw);

      if (!scenario[data.currentScene]) {
        throw new Error("保存されたシーンが存在しません。");
      }

      currentScene = data.currentScene;
      currentLine = data.currentLine || 0;
      displayedLine = !!data.displayedLine;

      Object.keys(affection).forEach(key => {
        affection[key] = data.affection?.[key] || 0;
      });

      logHistory.length = 0;

      if (Array.isArray(data.logHistory)) {
        logHistory.push(...data.logHistory);
      }

      waitingChoice = false;
      currentChoice = null;

      const line = getCurrentLineData();

      if (!line) {
        throw new Error("保存された文章が存在しません。");
      }

      if (line.choice && !data.displayedLine) {
        renderCurrentLine();
      } else if (line.choice) {
        // 選択肢画面の復元
        renderCurrentLine();
      } else {
        renderCurrentLine();

        // 保存時点で文章が表示済みだった状態に戻す
        displayedLine = !!data.displayedLine;
      }

      if (showAlert) {
        alert("ゲームをロードしました。");
      }

      return true;

    } catch (error) {
      console.error("ロードエラー:", error);

      if (showAlert) {
        alert("セーブデータの読み込みに失敗しました。");
      }

      return false;
    }
  }

  // ==========================================
  // 13. ログ画面
  // ==========================================

  if (logButton && logOverlay && logClose) {

    logButton.addEventListener("click", () => {

      updateLog();

      logOverlay.style.display = "block";
      textboxWrapper.style.display = "none";
      choiceContainer.style.display = "none";

      if (menuPanel) menuPanel.classList.remove("show");
      if (menuButton) menuButton.style.display = "none";

    });

    logClose.addEventListener("click", () => {

      logOverlay.style.display = "none";

      if (menuButton) menuButton.style.display = "block";

      const line = getCurrentLineData();

      if (waitingChoice && line && line.choice) {
        showChoices(line);
        // showChoicesでログを再追加しないように最後の重複を削除
        if (logHistory.length >= 2) {
          const last = logHistory[logHistory.length - 1];
          if (last.text === "▼ " + line.text) {
            logHistory.pop();
          }
        }
      } else {
        textboxWrapper.style.display = "block";
        choiceContainer.style.display = "none";
      }

    });
  }

  // ==========================================
  // 14. メニュー
  // ==========================================

  if (menuButton && menuPanel) {

    menuButton.addEventListener("click", (event) => {

      event.stopPropagation();

      const isOpen = menuPanel.classList.toggle("show");

      menuButton.classList.toggle("active", isOpen);
      menuButton.setAttribute("aria-expanded", String(isOpen));

    });

  }

  if (menuClose) {
    menuClose.addEventListener("click", () => {
      menuPanel.classList.remove("show");
      menuButton.classList.remove("active");
    });
  }

  document.addEventListener("click", (event) => {

    if (!menuPanel || !menuButton) return;

    if (
      !menuPanel.contains(event.target) &&
      event.target !== menuButton
    ) {
      menuPanel.classList.remove("show");
      menuButton.classList.remove("active");
    }

  });

  // ==========================================
  // 15. メニュー操作
  // ==========================================

  if (saveButton) {
    saveButton.addEventListener("click", saveGame);
  }

  if (loadButton) {
    loadButton.addEventListener("click", () => loadGame(true));
  }

  if (menuHome) {
    menuHome.addEventListener("click", () => {
      window.location.href = "index.html";
    });
  }

  // ==========================================
  // 16. ゲーム開始
  // ==========================================

  function startGame() {

    currentScene = "Start";
    currentLine = 0;

    waitingChoice = false;
    currentChoice = null;
    displayedLine = false;

    choiceContainer.innerHTML = "";
    choiceContainer.style.display = "none";

    textboxWrapper.style.display = "block";

    logHistory.length = 0;

    renderCurrentLine();
  }

  // ==========================================
  // 17. 起動時処理
  // ==========================================

  const shouldLoad = localStorage.getItem("loadOnStart") === "true";

  localStorage.removeItem("loadOnStart");

  if (shouldLoad) {

    if (confirm("前回の続きから始めますか？")) {

      if (!loadGame(false)) {
        startGame();
      }

    } else {
      startGame();
    }

  } else {

    startGame();

  }

});
