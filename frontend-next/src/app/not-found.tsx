import { Bowl } from "@/components/Bowl";
import { ButtonLink } from "@/components/Button";
import { BackLink, Screen } from "@/components/Screen";
import screen from "@/components/Screen.module.css";

export default function NotFound() {
  return (
    <Screen back={<BackLink href="/" />}>
      <div className={screen.body}>
        <Bowl fill={0} />
        <h1 className={screen.title}>없는 화면이에요</h1>
        <p className={screen.lead}>주소가 바뀌었거나 잘못 입력됐어요.</p>
        <div className={screen.bottom}>
          <ButtonLink href="/">혜택 둘러보기</ButtonLink>
        </div>
      </div>
    </Screen>
  );
}
