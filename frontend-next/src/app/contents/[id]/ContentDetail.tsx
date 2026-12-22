"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Bowl } from "@/components/Bowl";
import { Button, ButtonLink } from "@/components/Button";
import { CategoryIcon } from "@/components/CategoryIcon";
import { ContentListPlaceholder } from "@/components/ContentList";
import styles from "@/components/Contents.module.css";
import { DeadlineLabel } from "@/components/DeadlineLabel";
import { Nav } from "@/components/Nav";
import { ReviewList } from "@/components/ReviewList";
import reviewStyles from "@/components/Reviews.module.css";
import { BackButton, Screen } from "@/components/Screen";
import screen from "@/components/Screen.module.css";
import {
  ApiError,
  getContent,
  getFavorites,
  getMe,
  getReviews,
  messageOf,
  type Content,
  type ContentDetails,
  type Me,
  type ReviewSummary,
} from "@/lib/api";
import { deadlineOf, periodText } from "@/lib/period";
import { useFavorites } from "@/lib/useFavorites";

function hasStructuredDetails(details: ContentDetails | null): details is ContentDetails {
  if (!details || details.schemaVersion !== 1) return false;
  return (
    details.eligibility.length > 0 ||
    details.benefits.length > 0 ||
    periodText(details.period) !== null ||
    details.conditions.length > 0 ||
    details.application.method !== null ||
    details.application.steps.length > 0 ||
    details.documents.length > 0 ||
    details.cautions.length > 0
  );
}

function DetailList({
  id,
  title,
  items,
}: {
  id: string;
  title: string;
  items: string[];
}) {
  if (items.length === 0) return null;

  return (
    <section className={styles.detailSection} aria-labelledby={id}>
      <h2 id={id} className={styles.detailTitle}>
        {title}
      </h2>
      <ul className={styles.detailList}>
        {items.map((item, index) => (
          <li key={`${id}-${index}`}>{item}</li>
        ))}
      </ul>
    </section>
  );
}

function StructuredDetails({ details }: { details: ContentDetails }) {
  const period = periodText(details.period);
  const applicationSteps = details.application.steps;

  return (
    <div className={styles.details}>
      <DetailList id="content-eligibility" title="대상" items={details.eligibility} />
      {details.benefits.length > 0 && (
        <section className={styles.detailSection} aria-labelledby="content-benefits">
          <h2 id="content-benefits" className={styles.detailTitle}>
            혜택
          </h2>
          <ul className={styles.benefitList}>
            {details.benefits.map((benefit, index) => (
              <li className={styles.benefitItem} key={`${benefit.label}-${index}`}>
                <span className={styles.benefitLabel}>{benefit.label}</span>
                <span className={styles.benefitValue}>{benefit.value}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {period && (
        <section className={styles.detailSection} aria-labelledby="content-period">
          <h2 id="content-period" className={styles.detailTitle}>
            기간
          </h2>
          <p className={styles.detailParagraph}>{period}</p>
        </section>
      )}
      <DetailList id="content-conditions" title="조건" items={details.conditions} />
      {(details.application.method !== null || applicationSteps.length > 0) && (
        <section className={styles.detailSection} aria-labelledby="content-application">
          <h2 id="content-application" className={styles.detailTitle}>
            신청 방법
          </h2>
          {details.application.method !== null && (
            <p className={styles.detailParagraph}>{details.application.method}</p>
          )}
          {applicationSteps.length > 0 && (
            <ol className={styles.detailList}>
              {applicationSteps.map((step, index) => (
                <li key={`application-${index}`}>{step}</li>
              ))}
            </ol>
          )}
        </section>
      )}
      <DetailList id="content-documents" title="준비 서류" items={details.documents} />
      <DetailList id="content-cautions" title="유의사항" items={details.cautions} />
    </div>
  );
}

async function fetchDetail(id: string) {
  const [me, content] = await Promise.all([getMe(), getContent(id)]);
  const [favorites, reviews] = await Promise.all([
    me.authenticated ? getFavorites() : [],
    // The benefit itself stays readable even if its reviews cannot be loaded.
    getReviews(content.contentId).catch(() => null),
  ]);
  return { me, content, favorites, reviews };
}

export function ContentDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [me, setMe] = useState<Me>();
  const [content, setContent] = useState<Content>();
  const [reviews, setReviews] = useState<ReviewSummary[] | null>(null);
  const [missing, setMissing] = useState(false);
  const [problem, setProblem] = useState("");
  const favorites = useFavorites(setProblem);

  function load() {
    fetchDetail(id).then(
      (loaded) => {
        favorites.replace(loaded.favorites);
        setMe(loaded.me);
        setContent(loaded.content);
        setReviews(loaded.reviews);
        setProblem("");
      },
      (error) => {
        if (error instanceof ApiError && (error.status === 404 || error.status === 400)) {
          setMissing(true);
          getMe().then(setMe, () => {});
        } else {
          setProblem(messageOf(error));
        }
      },
    );
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const back = (
    <BackButton
      label="뒤로 가기"
      onClick={() => (window.history.length > 1 ? router.back() : router.push("/"))}
    />
  );

  const nav = (
    <Nav me={me} path={`/contents/${id}`} onSignedOut={load} onProblem={setProblem} />
  );

  if (missing) {
    return (
      <Screen back={back} nav={nav}>
        <div className={screen.body}>
          <Bowl fill={0} />
          <h1 className={screen.title}>없어진 글이에요</h1>
          <p className={screen.lead}>주소가 바뀌었거나 더는 볼 수 없는 글이에요.</p>
          <div className={screen.bottom}>
            <ButtonLink href="/">다른 혜택 보기</ButtonLink>
          </div>
        </div>
      </Screen>
    );
  }

  if (!content) {
    return (
      <Screen wide back={back} nav={nav}>
        {problem ? (
          <div className={screen.body}>
            <h1 className={screen.title}>글을 불러오지 못했어요</h1>
            <p className={styles.problem} role="alert">
              {problem}
            </p>
            <div className={screen.bottom}>
              <Button onClick={load}>다시 시도</Button>
            </div>
          </div>
        ) : (
          <ContentListPlaceholder />
        )}
      </Screen>
    );
  }

  const favorite = favorites.ids.has(content.contentId);
  const sourceUrl = /^https?:\/\//.test(content.sourceUrl ?? "") ? content.sourceUrl : null;
  const structuredDetails = hasStructuredDetails(content.details) ? content.details : null;
  const deadline = structuredDetails && deadlineOf(structuredDetails.period);

  return (
    <Screen wide back={back} nav={nav}>
      <p className={styles.category}>
        <CategoryIcon category={content.category} />
        {content.category}
        {deadline && deadline.status !== "open" && <DeadlineLabel deadline={deadline} />}
      </p>
      <h1 className={screen.title}>{content.title}</h1>
      <p className={screen.lead}>{content.summary}</p>
      {structuredDetails ? (
        <>
          <StructuredDetails details={structuredDetails} />
          <section className={styles.detailSection} aria-labelledby="content-body-heading">
            <h2 id="content-body-heading" className={styles.detailTitle}>
              상세 안내
            </h2>
            <p className={styles.article}>{content.body}</p>
          </section>
        </>
      ) : (
        <p className={styles.article}>{content.body}</p>
      )}
      {content.sourceCode === "LOCAL_DEMO" ? (
        <p className={styles.note}>실제 정책이나 금융상품 정보가 아니에요.</p>
      ) : (
        sourceUrl && (
          <a className={styles.source} href={sourceUrl} target="_blank" rel="noreferrer">
            원문 보기 (새 창)
          </a>
        )
      )}

      <section className={reviewStyles.section} aria-labelledby="content-reviews">
        <div className={reviewStyles.sectionTop}>
          <h2 className={reviewStyles.heading} id="content-reviews">
            후기{reviews && ` ${reviews.length}개`}
          </h2>
          <Link className={reviewStyles.textLink} href={`/contents/${id}/reviews/new`}>
            후기 쓰기
          </Link>
        </div>
        {reviews && reviews.length > 0 ? (
          <ReviewList reviews={reviews} />
        ) : (
          <p className={reviewStyles.meta}>
            {reviews ? "아직 후기가 없어요. 첫 후기를 남겨 보세요." : "후기를 불러오지 못했어요."}
          </p>
        )}
      </section>

      <div className={styles.sticky}>
        {problem && (
          <p className={styles.problem} role="alert">
            {problem}
          </p>
        )}
        <Button
          variant={favorite ? "secondary" : "primary"}
          onClick={() => favorites.toggle(content.contentId, me?.authenticated ?? false)}
        >
          {favorite ? "찜 해제" : "찜하기"}
        </Button>
      </div>
    </Screen>
  );
}
