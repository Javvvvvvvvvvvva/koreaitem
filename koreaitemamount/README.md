# 코리아 물품재고관리 시스템

Chicago Order 물품 재고관리를 위한 웹 애플리케이션입니다.

## 주요 기능

- ✅ 재고수량 관리
- ✅ 재고부족 알림 및 주문리스트 생성
- ✅ 입고/출고 이력 추적
- ✅ 통계 대시보드
- ✅ CSV 내보내기/가져오기
- ✅ 모바일 최적화

## Vercel 배포 방법

### 방법 1: Vercel CLI 사용 (권장)

1. **Vercel CLI 설치**
   ```bash
   npm i -g vercel
   ```

2. **프로젝트 디렉토리에서 로그인**
   ```bash
   vercel login
   ```

3. **배포**
   ```bash
   vercel
   ```

4. **프로덕션 배포**
   ```bash
   vercel --prod
   ```

### 방법 2: GitHub 연동 (권장)

1. **GitHub에 저장소 생성**
   - GitHub에서 새 저장소 생성
   - 프로젝트 파일들을 커밋하고 푸시

2. **Vercel 웹사이트에서 배포**
   - [vercel.com](https://vercel.com) 접속
   - "Add New Project" 클릭
   - GitHub 저장소 선택
   - 프로젝트 설정:
     - Framework Preset: "Other"
     - Root Directory: `./`
   - "Deploy" 클릭

3. **자동 배포**
   - 이후 GitHub에 푸시할 때마다 자동으로 배포됩니다

### 방법 3: Vercel 웹 인터페이스

1. [vercel.com](https://vercel.com) 접속 및 로그인
2. "Add New Project" 클릭
3. "Import Git Repository" 또는 "Upload" 선택
4. 프로젝트 업로드 및 배포

## 로컬 개발

```bash
# 간단한 로컬 서버 실행
npx serve .

# 또는 Python 사용
python -m http.server 8000
```

## 기술 스택

- HTML5
- CSS3
- Vanilla JavaScript
- LocalStorage (데이터 저장)

## 브라우저 지원

- Chrome (최신)
- Firefox (최신)
- Safari (최신)
- Edge (최신)
- 모바일 브라우저

## 라이선스

MIT

