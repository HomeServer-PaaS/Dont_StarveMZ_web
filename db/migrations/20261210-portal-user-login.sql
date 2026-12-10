-- 기존 DB의 portal_user를 이메일 로그인용 구조로 바꾼다(데이터 유지, 한 번만 실행).
-- 새로 만드는 DB는 guljima-mz-portal-local.sql에 이미 반영되어 있어 실행하지 않는다.
-- 지금까지의 사용자는 모두 데모 로그인으로 만들어졌으므로 DEMO로 옮긴다.
-- 백엔드를 끄고 실행한 뒤 새 버전을 켠다.
USE guljima_mz_portal;

ALTER TABLE portal_user
    ADD COLUMN provider      VARCHAR(20)  NULL AFTER user_id,
    ADD COLUMN login_id      VARCHAR(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NULL AFTER provider,
    ADD COLUMN password_hash VARCHAR(100) NULL AFTER login_id,
    ADD COLUMN nickname      VARCHAR(30)  NULL AFTER password_hash,
    ADD COLUMN status        VARCHAR(20)  NOT NULL DEFAULT 'ACTIVE' AFTER nickname;

UPDATE portal_user
SET provider = 'DEMO',
    login_id = IF(kakao_user_id = 990000000000, 'demo', CONCAT('demo-', kakao_user_id)),
    nickname = IF(kakao_user_id = 990000000000, '로컬 데모 사용자', '데모 사용자')
WHERE user_id > 0;

ALTER TABLE portal_user
    MODIFY COLUMN provider VARCHAR(20) NOT NULL,
    MODIFY COLUMN login_id VARCHAR(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
    MODIFY COLUMN nickname VARCHAR(30) NOT NULL,
    DROP COLUMN kakao_user_id,
    ADD UNIQUE KEY uk_portal_user_login (provider, login_id);
