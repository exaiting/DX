# 금융기관 AI & 업무자동화 웹페이지

## 프로젝트 개요
금융 산업에 적용 가능한 AI 기술과 실제 적용 사례를 소개하는 정적 웹페이지.
1시간마다 `data/content.json`에서 최신 데이터를 자동으로 로드하여 업데이트.

## 프로젝트 구조
```
DX/
├── index.html          # 메인 HTML (분리형)
├── standalone.html     # 단일 파일 버전
├── css/style.css       # 스타일시트
├── js/app.js           # 메인 앱 로직 (데이터 로드, 렌더링, 자동 업데이트)
├── data/content.json   # 콘텐츠 데이터 (기술, 사례, 트렌드, 통계)
└── package.json        # 프로젝트 설정
```

## 개발 서버 실행
```bash
npm run dev
```

## 콘텐츠 수정
`data/content.json`을 수정하면 페이지에 자동 반영됩니다.
- `sections.stats`: 주요 지표
- `sections.technologies`: 적용 가능 기술
- `sections.cases`: 적용 사례
- `sections.trends`: 트렌드
