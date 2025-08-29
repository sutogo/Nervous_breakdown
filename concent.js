(function() {
    'use strict';

    const NUMBER_STR = ["","A","2","3","4","5","6","7","8","9","10","J","Q","K","Joker"];
    // TODO: 第三段階で，上にジョーカーを追加し，インデックスを定数JOKER_IDXに，
    // 枚数を定数NUM_JOKERSに設定.
    const JOKER_IDX = 14; // ジョーカーのインデックス
    const NUM_JOKERS = 1; // ジョーカーの枚数

    const SUITS = [["♠", "black"], ["♥", "red"], ["♦", "red"], ["♣", "black"]];
    const NUM_SUITS = SUITS.length;
    const CARD_WIDTH = 60;
    const CARD_HEIGHT = 80;
    const CARD_COLOR = {
        red: "#FF0000",
        black: "#000000"
    };
    const BACK_IMAGE = "13.png"; // カードの裏面画像

    // 枠の指定（修正可）
    const BORDER_COLOR = "blue";
    const BORDER_RADIUS = 9;
    const BORDER_WIDTH = 1;

    // 影の指定（修正可）
    const SHADOW_WIDTH = 10;
    const SHADOW_COLOR = "#404080";
    const FONT_SIZE = 20;
    const GRID_WIDTH = CARD_WIDTH + 2 * BORDER_WIDTH + SHADOW_WIDTH;
    const GRID_HEIGHT = CARD_HEIGHT + 2 * BORDER_WIDTH + SHADOW_WIDTH;
    const SHOW_ON_MISTAKES = 1000; // ミスをしたときに表示する時間（ミリ秒）

    // TODO: 第二段階では，下記の3変数は値を設定せず，HTML要素から読み取る
    let colorSensitive; // 色の区別をするかどうか
    let numCols; // 横に並べる枚数
    let maxNumber; // カードの最大番号（1~13）
    //↑TODO↑

    // 第三段階で，ジョーカー有無を示す変数，ジョーカー札を覚える変数を定義
    let hasJoker; // ジョーカー札を使用するかどうか
    let jokerCard; // ジョーカー札を覚える
    let numCards; 
    let numPairs;
    let numRows;
    let countUpTimer;
    let turnUpTimer;
    let numBackPairs;
    let cards; //カードオブジェクトの配列
    let firstCard; //最初にめくったカード
    let startTime; //ゲーム開始時刻
    let fieldElem;
    let elapsedElem;
    // TODO: 第二段階でしたに設定変更用のフォーム，部品要素を表す変数を追加する．
    let settingForm; // 設定入力用のフォーム
    let startButton; // ゲーム開始ボタン
    let colorSensitiveCheck; // 色の区別をするかどうか
    let numColsInput; // 横に並べる枚数
    let maxNumberSelect; //カードの最大番号
    // TODO: 第三段階で，ジョーカーの有無のチェックボックス部品要素を表す変数を追加する．
    let jokerCheck; // ジョーカー有無のチェックボックス
    // TODO: 第三段階で，ジョーカー札の文字の色，サイズを表す定数，ジョーカーを開けた回数のカウンタ変数を追加する．
    const JOKER_COLOR = "blue"; // ジョーカー札の文字色
    const JOKER_FONT_SIZE = 13; // ジョーカー札のフォントサイズ
    let jokerOpen; // ジョーカーを開けた回数

    // 配列のシャッフル（Fisher--Yates）
    function shuffle(a) {
        let i = a.length;
        while (i > 1) {
            const j = Math.floor(Math.random() * i);
            const t = a[--i];
            a[i] = a[j];
            a[j] = t;
        }
    }

    function gridX(idx){return idx % numCols;}
    function gridY(idx){return Math.floor(idx / numCols);}

    function cancelEvent() {
        clearInterval(countUpTimer);
        countUpTimer = null;
        if (turnUpTimer) {
            clearTimeout(turnUpTimer);
            turnUpTimer = null;
        }
        // TODO:第一段階で，各カードについて，clickイベントの処理を中止させるコードを入れる．
        cards.forEach(card => {
            card.element.removeEventListener('click', card.clickHandler);
        });
    }

    //カードを表すクラス
    class Card {
        constructor(idx, num, suit) {
            // 第三段階で，ジョーカー符だかどうかを示す変数isJokerを設定する．
            // また，ジョーカー札の場合はthisを変数jokerCardに記憶する．
            const isJoker = (num === JOKER_IDX); // ジョーカー札かどうか
            if (isJoker) {
              jokerCard = this; // ジョーカー札を覚える
            }
            this.number = num; // 番号
            this.suit = suit; // スート
            const elem = document.createElement('div');
            this.element = elem;
            const s = elem.style;
            s.width = CARD_WIDTH + "px";
            s.height = CARD_HEIGHT + "px";
            s.lineHeight = CARD_HEIGHT + "px";
            s.backgroundColor = CARD_COLOR;
            s.backgroundSize = "cover";
            s.border = BORDER_WIDTH + "px solid " + BORDER_COLOR;
            s.borderRadius = BORDER_RADIUS + "px";
            s.boxShadow = SHADOW_WIDTH + "px " + SHADOW_WIDTH + "px " + SHADOW_COLOR;
            s.textAlign = "center";
            s.fontSize = (!isJoker ? FONT_SIZE : JOKER_FONT_SIZE) + "px"; //TODO:　第三段階で変更
            s.color = !isJoker ? SUITS[suit][1] : JOKER_COLOR; // TODO:　第三段階で変更
            s.position = "absolute";
            // TODO: 第一段階で，faceDownメソッドを呼び出す
            this.faceDown(); // カードを伏せる
            this.setPos(idx);
            // TODO: 第一段階で，clickイベントの処理を開始させる．
            // 処理はonClickメソッドだが，thisのbindが必要
            this.clickHandler = this.onClick.bind(this);
            elem.addEventListener('click', this.clickHandler);
        }

        // 指定されたインデックスに該当する位置に配置 
    setPos(idx) {
      this.element.style.left = (gridX(idx) * GRID_WIDTH) + 'px';
      this.element.style.top = (gridY(idx) * GRID_HEIGHT) + 'px';
    }

    // カードをめくる 
    faceUp() {
      // TODO:第一段階で、処理内容を入れる 
      this.element.style.backgroundImage = "none"; // 裏面画像を消す
      this.element.textContent = (this.number !== JOKER_IDX ? SUITS[this.suit][0]: "" )+ NUMBER_STR[this.number]; 
      this.face = true; // カードがめくられた状態
    }
    // カードを伏せる 
    faceDown() {
      // TODO:第一段階で、処理内容を入れる 
      this.element.style.backgroundImage = `url(${BACK_IMAGE})`; // 裏面画像を表示
      this.element.textContent = ""; // 番号を消す
      this.face = false; // カードが伏せられた状態
    }

    // カードがクリックされたときの処理 
    onClick(event) {
      if (turnUpTimer || this.face) {  
        return; // もう開いた札か2枚開いた後なら何もしない 
      }
      // TODO:第一段階で、faceUp メソッドを呼び出す 
      this.faceUp();
      // TODO:第三段階で、ジョーカーを開けた時の処理を追加する 
      if (this === jokerCard) {
        ++jokerOpen; // ジョーカーを開けた回数をカウント
        if (jokerOpen === 2) {
          // ジョーカーを開けたときの処理
          cancelEvent(); // イベント処理を中止
          for (let i = 0, len = settingForm.elements.length; i < len; i++) {
            settingForm.elements[i].disabled = false; // 入力部品を有効化
          }
          setTimeout(() => {alert(`ジョーカーを2回開けました．\n失敗です．`);}, 300);
          return; // ジョーカーを2回開けたら終了
        } 
      }
      // 1枚目のとき 
      if (firstCard === null) {  
        firstCard = this;  
        return;  
      }
      // 2枚目のとき 
      // TODO:第二段階で、colorSensitive が真のときには 
      // 番号が同じ、かつ、色が同じのときに限り当りとし 
      // colorSensitive が偽のときは番号の一致だけで判断する 
      // ように修正する。 
      let isMatch = false; // 当たり判定の結果を保持する変数
      if (colorSensitive) { // 色区別が有効な場合
        if (this.number === firstCard.number && SUITS[this.suit][1] === SUITS[firstCard.suit][1]) {
          isMatch = true; // 番号と色が一致する場合に当たり
        }
      } else { // 色区別が無効な場合
        if (this.number === firstCard.number) {
          isMatch = true; // 番号のみが一致する場合に当たり
        }
      }

      if (isMatch) { // 修正後の当たり判定
        // 当り 
        firstCard = null;  
        --numBackPairs;  
        // TODO:第一段階で、クリアチェックを入れる。(第二段階,第三段階で修正) 
        // TODO: クリア時の処理として、 
        // 第一段階で、イベント処理中止、メッセージ表示を行なわせる 
        // 第二段階で、設定入力用コントロール部品の有効化を行なわせる 
        // 第三段階で、ジョーカー有りの場合、ジョーカー札を開く 
        if (numBackPairs === 0) {  
          if (hasJoker) {
            jokerCard.faceUp(); // ジョーカー札を開く
          }
          cancelEvent();  
          setTimeout(() => alert(`クリアしました.`), 300);  
          //alert(`クリアしました.`);
          for (let i = 0, len = settingForm.elements.length; i < len; i++) {
            settingForm.elements[i].disabled = false; // 入力部品を有効化 
          }
        }

      } else {
        // はずれ 
        turnUpTimer = setTimeout(() => {  
          turnUpTimer = null;  
          firstCard.faceDown();  
          this.faceDown();  
          firstCard = null;  
        }, SHOW_ON_MISTAKES);
      }
    }
  }
  // 周期的呼び出し関数 (プレイ中ずっと動いている) 
  function countUp() {
    elapsedElem.textContent = ((Date.now() - startTime) / 1000).toFixed();
  }

  // ゲーム開始 
  function startGame() {
    if (countUpTimer) {
      cancelEvent();
    }
    // TODO:第二段階で、下記の3変数の値を、それぞれ該当する 
    // HTML 要素から読み取る 
    // colorSensitive, numCols, maxNumber 
    colorSensitive = colorSensitiveCheck.checked;
    numCols = Number(numColsInput.value);
    maxNumber = Number(maxNumberSelect.value);
    if (isNaN(numCols) || !Number.isInteger(numCols) || numCols < 2 || numCols > 13) {
      alert("横配置数が不正または範囲（2~13）外です");
      return;
    }
    // TODO:第三段階で、変数 jokerCheck の値を、該当する 
    // HTML 要素から読み取る 
    hasJoker = jokerCheck.checked; // ジョーカー有無のチェックボックスの値を取得
    // TODO:第三段階で、変数 jokerCard の値を null に設定する。 
    // 変数 jokerOpen の値をゼロクリアする 
    jokerCard = null; // ジョーカー札を初期化
    jokerOpen = 0; // ジョーカーを開けた回数を初期化
    // TODO:第二段階で、設定入力用コントロール部品を無効化する 
    for(let i = 0, len = settingForm.elements.length; i<len; i++) {
      settingForm.elements[i].disabled = true;
    }
    // TODO:第三段階で、下記コードを変更 
    numCards = NUM_SUITS * maxNumber + (hasJoker ? NUM_JOKERS : 0); 
    numPairs = (NUM_SUITS * maxNumber) / 2;   
    numRows = Math.ceil(numCards / numCols);  
    cards = new Array(numCards);  
    const indexes = [...Array(numCards).keys()]; //連番を持つ配列を用意 
    shuffle(indexes);  
    // ランダムに並び替え 
    // トランプカードを生成 
    indexes.forEach((idx, i) => {  
      const num = Math.floor(i / NUM_SUITS) + 1;  
      // TODO:第三段階で、下記コードを修正 
      if (i < NUM_SUITS * maxNumber) { // 通常のカードの場合 
        cards[idx] = new Card(idx, num, i % NUM_SUITS);  
      } else { // ジョーカーの場合
        cards[idx] = new Card(idx, JOKER_IDX, -1); // ジョーカーの情報を設定
      }
    });
    fieldElem.style.width = (GRID_WIDTH * numCols) + 'px'; 
    fieldElem.style.height = (GRID_HEIGHT * numRows) + 'px';  

    // 一つ前のゲームがある場合は削除 
    while (fieldElem.firstChild) {  
      fieldElem.removeChild(fieldElem.firstChild);  
    }
    // カード配列の各要素をボード要素に追加 
    cards.forEach(card => fieldElem.appendChild(card.element));  
    numBackPairs = numPairs;  
    firstCard = null;  
    startTime = Date.now();  
    countUpTimer = setInterval(countUp, 970);  
  }
    
    // 初期化関数 
    function init() {
    fieldElem = document.getElementById('field');  
    fieldElem.style.position = 'relative'; // ; 位置の基準とする 
    elapsedElem = document.getElementById('elapsed');  
    // TODO:第二段階で、フォーム部品、開始ボタン、色区別チェックボックス、 
    // 横表示枚数、最大番号をそれぞれ表す HTML 要素を変数 settingForm, 
    // startButton, colorSensitiveCheck, numColsInput, maxNumberSelectに、 
    // それぞれ設定する 
    settingForm = document.forms.settingForm;
    startButton = settingForm.startButton;
    colorSensitiveCheck = settingForm.colorSensitiveCheck;
    numColsInput = settingForm.numColsInput;
    maxNumberSelect = settingForm.maxNumberSelect;
    // TODO:第三段階で、ジョーカー有無チェックボックスを表す HTML 要素を 
    // jokerCheck に設定する 
    jokerCheck = settingForm.jokerCheck;
    // TODO:第二段階で、開始ボタンのクリックで startGame を呼び出すように設定 
    startButton.addEventListener('click', startGame);
    // TODO:第一段階では、直接 startGame 関数を呼び出す (第二段階では削除) 

    //マウスによる選択を禁止
    fieldElem.onselectstart = () => false;
    fieldElem.onmousedown = ev => {
        ev.preventDefault(); // マウスのドラッグを禁止
        return false; // マウスの選択を禁止
    };
  }
    // 読み込み時に実行 
  const readyState = document.readyState;  
  if (readyState !== 'interactive' && readyState !== 'complete') {  
    document.addEventListener('DOMContentLoaded', init);  
  } else {
    setTimeout(init);  
  }
}());