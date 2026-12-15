'use strict';
/* =========================================================
   SECTIONS : 파이프로 들어가면 열리는 포트폴리오 창
   - 지금은 임시 문구(placeholder)입니다.
   - 내용이 정해지면 html 부분만 바꾸면 됩니다.
   - color 를 바꾸면 창 색 / 파이프 색(world.js 의 pipes.color)을 구역별로 다르게 할 수 있어요.
   ========================================================= */
window.SECTIONS = {
  about: {
    title: 'ABOUT',
    color: '#f42b83',
    html: `
      <h2>kiwiiyum</h2>
      <p>여기에 kiwiiyum 소개 글이 들어갑니다.</p>
      <p class="dim">(임시 문구) 프로필 이미지 / 한 줄 소개 / 활동 이력 등을 넣을 수 있어요.</p>
    `,
  },
  portfolio: {
    title: 'PORTFOLIO',
    color: '#f42b83',
    html: `
      <h2>PORTFOLIO</h2>
      <div class="grid">
        <div class="card"><div class="ph">COMING<br>SOON</div><b>Track 01</b></div>
        <div class="card"><div class="ph">COMING<br>SOON</div><b>Track 02</b></div>
        <div class="card"><div class="ph">COMING<br>SOON</div><b>Track 03</b></div>
        <div class="card"><div class="ph">COMING<br>SOON</div><b>Track 04</b></div>
      </div>
      <p class="dim">(임시 문구) 곡 커버 / 플레이어 / 설명이 들어갈 자리예요.</p>
    `,
  },
  contact: {
    title: 'CONTACT',
    color: '#f42b83',
    html: `
      <h2>CONTACT</h2>
      <ul class="list">
        <li>E-MAIL : (준비 중)</li>
        <li>INSTAGRAM : (준비 중)</li>
        <li>SOUNDCLOUD : (준비 중)</li>
      </ul>
      <p class="dim">(임시 문구) 연락처가 정해지면 이곳에 넣어요.</p>
    `,
  },
  secret: {
    title: '???',
    color: '#f42b83',
    html: `
      <h2>? ? ?</h2>
      <p>아직 비밀이에요.</p>
      <p class="dim">(임시 문구) 숨겨진 구역 - 무엇을 넣을지는 나중에 정해요.</p>
    `,
  },
};
