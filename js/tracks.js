'use strict';
/* =========================================================
   TRACKS : PORTFOLIO 작품 플레이어 (게임 스타일 창)
   - 아래 TRACKS 배열만 고치면 됩니다
     name  : 곡 제목
     desc  : 설명 (줄바꿈은 \n)
     url   : 이동할 링크 (비워 두면 LINK 버튼이 비활성)
     video : 유튜브 영상 ID (예 'dQw4w9WgXcQ') / 비워 두면 썸네일(없으면 NO SIGNAL)
     thumb : 창에 보일 썸네일 이미지 경로 (img/ 폴더)
     screen: 모니터 화면에 보일 48x28 이미지 경로
   ========================================================= */
(function () {
  const TRACKS = [
    { name: 'In my zone', desc: '언니 이거 네이버 카페에 있는대로 하면 되나요?', url: 'https://naver.me/GYDKaWSd?tc=shared_link', video: '', thumb: 'img/thumb_01.jpg', screen: 'img/thumb_01_s.png' },
    { name: 'How can I stop now', desc: '이 언니 이젠 설명도 안 적으셨네', url: 'https://naver.me/GWWQE1gg?tc=shared_link', video: '', thumb: 'img/thumb_02.jpg', screen: 'img/thumb_02_s.png' },
    { name: 'Hello Tomorrow', desc: '', url: 'https://naver.me/5p0zRQlp?tc=shared_link', video: '', thumb: 'img/thumb_03.jpg', screen: 'img/thumb_03_s.png' },
    { name: 'WHY WAIT', desc: '', url: 'https://naver.me/IFEWsOss?tc=shared_link', video: '', thumb: 'img/thumb_04.jpg', screen: 'img/thumb_04_s.png' },
    { name: 'SURF', desc: '', url: 'https://naver.me/FQurgwn1?tc=shared_link', video: '', thumb: 'img/thumb_05.jpg', screen: 'img/thumb_05_s.png' },
  ];
  const T = (window.Tracks = { list: TRACKS, screenImg: [] });
  TRACKS.forEach((tr, i) => { if (tr.screen) { const im = new Image(); im.src = tr.screen + '?v=79'; T.screenImg[i] = im; } });
  let el = null, cur = -1;

  function build() {
    el = document.createElement('div');
    el.id = 'trackwin';
    el.hidden = true;
    el.innerHTML =
      '<div class="tw-box">' +
      '<div class="tw-bar"><span class="tw-title"></span><button class="tw-x" type="button">X</button></div>' +
      '<div class="tw-body">' +
      '<div class="tw-screen"><div class="tw-video"></div></div>' +
      '<div class="tw-info"><div class="tw-name"></div><div class="tw-desc"></div></div>' +
      '</div>' +
      '<div class="tw-btns"><button class="tw-link" type="button">GO TO MUSIC</button><button class="tw-close" type="button">CLOSE</button></div>' +
      '<div class="tw-help">ENTER : GO TO MUSIC &nbsp; / &nbsp; ESC : CLOSE</div>' +
      '</div>';
    document.body.appendChild(el);
    el.querySelector('.tw-x').onclick = T.close;
    el.querySelector('.tw-close').onclick = T.close;
    el.querySelector('.tw-link').onclick = go;
    el.addEventListener('mousedown', (e) => { if (e.target === el) T.close(); });
  }
  function go() {
    const t = TRACKS[cur];
    if (t && t.url) window.open(t.url, '_blank', 'noopener');
  }
  T.isOpen = () => !!el && !el.hidden;
  T.open = (i) => {
    if (!el) build();
    const t = TRACKS[i]; if (!t) return;
    cur = i;
    el.querySelector('.tw-title').textContent = 'NOW PLAYING - TRACK ' + String(i + 1).padStart(2, '0');
    el.querySelector('.tw-name').textContent = t.name;
    el.querySelector('.tw-desc').textContent = t.desc;
    const v = el.querySelector('.tw-video');
    v.innerHTML = '';
    if (t.video) {
      const f = document.createElement('iframe');
      f.src = 'https://www.youtube.com/embed/' + encodeURIComponent(t.video);
      f.allow = 'accelerometer; autoplay; encrypted-media; picture-in-picture';
      f.setAttribute('allowfullscreen', '');
      v.appendChild(f);
    } else if (t.thumb) {
      const im = document.createElement('img');
      im.src = t.thumb + '?v=79'; im.className = 'tw-thumb'; im.alt = t.name;
      v.appendChild(im);
    } else {
      v.innerHTML = '<div class="tw-nosig"><span>NO SIGNAL</span></div>';
    }
    const lk = el.querySelector('.tw-link');
    lk.disabled = !t.url;
    lk.textContent = 'GO TO MUSIC';
    el.hidden = false;
  };
  T.close = () => {
    if (!el) return;
    el.hidden = true;
    el.querySelector('.tw-video').innerHTML = '';
  };
  window.addEventListener('keydown', (e) => {
    if (!T.isOpen()) return;
    if (e.key === 'Escape' || e.key === 'ArrowDown') { e.preventDefault(); T.close(); }
    else if (e.key === 'Enter') { e.preventDefault(); go(); }
    else e.stopPropagation();
  }, true);
})();
