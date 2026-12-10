-- 로컬 개발용 스키마 + 더미 데이터 (각 테이블 5건)
-- 스키마는 백엔드 JPA 엔티티(content, portal_user, favorite)에 맞춰 추론한 것으로, 실제 DB 컨테이너의 init/ SQL과 다를 수 있다.
-- 주의: 다시 실행하면 세 테이블을 지우고 새로 만든다.
CREATE DATABASE IF NOT EXISTS guljima_mz_portal CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE guljima_mz_portal;

DROP TABLE IF EXISTS favorite;
DROP TABLE IF EXISTS portal_user;
DROP TABLE IF EXISTS content;

CREATE TABLE content (
    content_id     BIGINT       NOT NULL AUTO_INCREMENT PRIMARY KEY,
    source_code    VARCHAR(50)  NOT NULL,
    source_item_id VARCHAR(100) NOT NULL,
    title          VARCHAR(200) NOT NULL,
    category       VARCHAR(50)  NOT NULL,
    summary        VARCHAR(500) NOT NULL,
    body           TEXT         NOT NULL,
    source_url     VARCHAR(500) NULL,
    is_published   BOOLEAN      NOT NULL DEFAULT FALSE,
    approved_at    DATETIME     NULL,
    updated_at     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE portal_user (
    user_id       BIGINT       NOT NULL AUTO_INCREMENT PRIMARY KEY,
    provider      VARCHAR(20)  NOT NULL,
    login_id      VARCHAR(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
    password_hash VARCHAR(100) NULL,
    nickname      VARCHAR(30)  NOT NULL,
    status        VARCHAR(20)  NOT NULL DEFAULT 'ACTIVE',
    created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_portal_user_login (provider, login_id)
);

CREATE TABLE favorite (
    user_id      BIGINT   NOT NULL,
    content_id   BIGINT   NOT NULL,
    favorited_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, content_id),
    FOREIGN KEY (user_id) REFERENCES portal_user (user_id),
    FOREIGN KEY (content_id) REFERENCES content (content_id)
);

-- 콘텐츠 5건: 기능 확인용 가짜 데이터(실제 정책·금융상품 아님). 5번은 비공개라 목록·상세에 나오지 않는다.
INSERT INTO content (content_id, source_code, source_item_id, title, category, summary, body, source_url, is_published, approved_at, updated_at) VALUES
(1, 'LOCAL_DEMO', 'demo-001', '[샘플] 첫 월급 관리 체크리스트', '금융', '월급을 받으면 먼저 확인할 항목을 정리한 샘플 콘텐츠입니다.', '이 글은 화면 확인용 가짜 데이터입니다. 실제 금융 정보를 안내하지 않습니다.', NULL, TRUE, '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
(2, 'LOCAL_DEMO', 'demo-002', '[샘플] 자취 장보기 예산 짜기', '생활', '한 달 식비 예산을 나누는 방법을 보여 주는 샘플 콘텐츠입니다.', '이 글은 화면 확인용 가짜 데이터입니다.', 'https://example.com/demo-002', TRUE, '2026-12-02 09:00:00', '2026-12-02 09:00:00'),
(3, 'LOCAL_DEMO', 'demo-003', '[샘플] 비상금 통장 나누기', '금융', '생활비와 비상금을 분리하는 예시를 담은 샘플 콘텐츠입니다.', '이 글은 화면 확인용 가짜 데이터입니다. 실제 금융 정보를 안내하지 않습니다.', NULL, TRUE, '2026-12-03 09:00:00', '2026-12-03 09:00:00'),
(4, 'LOCAL_DEMO', 'demo-004', '[샘플] 중고 가전 고르는 요령', '생활', '중고 거래 전에 확인할 점을 정리한 샘플 콘텐츠입니다.', '이 글은 화면 확인용 가짜 데이터입니다.', 'https://example.com/demo-004', TRUE, '2026-12-04 09:00:00', '2026-12-04 09:00:00'),
(5, 'LOCAL_DEMO', 'demo-005', '[샘플] 검토 중인 콘텐츠', '금융', '아직 게시 전인 콘텐츠입니다.', '비공개 상태 확인용 가짜 데이터입니다.', NULL, FALSE, NULL, '2026-12-05 09:00:00');

-- 사용자 5명: 1번은 데모 로그인 사용자(DEMO, demo)라 로그인하면 이 계정을 그대로 쓴다.
INSERT INTO portal_user (user_id, provider, login_id, nickname, created_at) VALUES
(1, 'DEMO', 'demo', '로컬 데모 사용자', '2026-12-01 08:00:00'),
(2, 'DEMO', 'demo-2', '데모 사용자 2', '2026-12-01 08:10:00'),
(3, 'DEMO', 'demo-3', '데모 사용자 3', '2026-12-01 08:20:00'),
(4, 'DEMO', 'demo-4', '데모 사용자 4', '2026-12-01 08:30:00'),
(5, 'DEMO', 'demo-5', '데모 사용자 5', '2026-12-01 08:40:00');

-- 찜 5건: 데모 사용자(1번)는 콘텐츠 1·3을 찜한 상태로 시작한다(최근 찜한 3번이 목록 맨 위).
INSERT INTO favorite (user_id, content_id, favorited_at) VALUES
(1, 1, '2026-12-06 10:00:00'),
(1, 3, '2026-12-07 10:00:00'),
(2, 2, '2026-12-06 11:00:00'),
(3, 4, '2026-12-06 12:00:00'),
(4, 1, '2026-12-06 13:00:00');
