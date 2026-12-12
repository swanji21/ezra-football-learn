import { useCallback, useRef } from 'react';
import ModuleHeader from '../components/ModuleHeader';
import Board, { Key, type BoardItem } from '../components/Board';
import EnName from '../components/EnName';
import { CardPitchContext } from '../components/CardPitch';
import Card, { Tag } from '../components/Card';
import Tools from '../components/Tools';
import Quiz from '../components/Quiz';
import { shuffle } from '../lib/quiz';
import { useModuleLearning } from '../lib/useModuleLearning';
import ProgressPanel from '../components/ProgressPanel';
import ResumeToast from '../components/ResumeToast';
import SecCount from '../components/SecCount';
import { fixedQuestion } from '../lib/quiz';
import StackTable from '../components/StackTable';
import { FOUL_CARDS, GLOSSARY, LAWS, LAWS_BOARD_EXTRA, LAWS_CHIPS, LAWS_FIRST, LAWS_NEW, LAWS_QUIZ, RESTART, SEVERITY } from '../content/laws';
import type { QuizItem } from '../content/types';
import { LAWS_DIAGRAMS } from '../diagrams/laws';
import { matches, useModuleView } from '../lib/useModuleView';

const BOARD: Record<string, BoardItem> = {
  ...Object.fromEntries(LAWS_NEW.map((n) => [n.id, { title: n.title, en: n.en, desc: n.body, dg: n.dg }])),
  ...Object.fromEntries(LAWS.map((l) => [l.id, { title: `제${l.no}조 ${l.title}`, en: l.en, desc: l.summary + ' ' + l.points[0], dg: l.dg }])),
  ...Object.fromEntries(Object.entries(LAWS_BOARD_EXTRA).map(([id, [title, en, desc, dg]]) => [id, { title, en, desc, dg }])),
};
const RESTART_HEAD = ['재개', '직접 득점', '상대 거리', '오프사이드', '인플레이 시점'];

/** 원본 탭 태그: 대회 선택 > 2026/27 > 그림 보기 */
const tagOf = (dg: string, t?: 'opt' | 'new') =>
  t === 'opt' ? <Tag kind="opt">대회 선택</Tag> : t === 'new' ? <Tag kind="new">2026/27</Tag> : dg ? <Tag kind="d">그림 보기</Tag> : null;

const LEGEND = (
  <>
    <Key color="var(--yel)">공격 팀(→)</Key>
    <Key color="var(--red)">수비 팀</Key>
    <Key color="#111" border>심판</Key>
    <Key color="#fff">볼</Key>
  </>
);

export default function Laws() {
  const v = useModuleView(BOARD, LAWS_FIRST);
  const { q, show, on } = v;

  // 퀴즈: 15문항을 섞어 차례로 낸다
  const order = useRef<QuizItem[]>([]);
  const make = useCallback(() => {
    if (!order.current.length) order.current = shuffle(LAWS_QUIZ);
    return fixedQuestion(order.current.pop()!);
  }, []);

  const L = useModuleLearning('laws', v, make);
  const { onCard, p } = L;

  const news = LAWS_NEW.filter((n) => matches(q, n.title, n.en, n.body, n.opt ? '대회 선택' : n.dg ? '그림 보기' : ''));
  const laws = LAWS.filter((l) => matches(q, `제${l.no}조`, l.title, l.en, l.summary, l.points, l.dg ? '그림 보기' : ''));
  const restart = RESTART.filter((r) => matches(q, r));
  const sev = SEVERITY.filter((s) => matches(q, s.ko, s.en, s.desc, s.result));
  const fouls = FOUL_CARDS.filter((c) => matches(q, c.title, c.en, c.body));
  const gloss = GLOSSARY.filter((g) => matches(q, g.ko, g.en, g.def));
  const any = news.length + laws.length + restart.length + sev.length + fouls.length + gloss.length > 0;

  return (
    <>
      <ModuleHeader
        title="축구 경기 규칙 2026/27"
        intro="IFAB(국제축구평의회)의 Laws of the Game 2026/27판(2026년 7월 1일 시행)을 17개 조항별로 요약하고, 공식 용어집과 올해 바뀐 규칙을 함께 정리했습니다. 카드를 누르면 전술판에 위치와 거리가 그려집니다."
        stats={[[LAWS.length, '조항'], [LAWS_NEW.length, '2026/27 변경'], [GLOSSARY.length, '용어']]}
      />
      <div className="wrap">
        <Board
          ref={v.boardRef}
          variant="full"
          field="laws"
          diagrams={LAWS_DIAGRAMS}
          item={v.item}
          label="선택한 규칙을 그린 축구장"
          legend={LEGEND}
          chips={LAWS_CHIPS}
          active={v.sel}
          onChip={(id) => show(id)}
        />
        <CardPitchContext value={{ narrow: v.narrow, opened: v.opened, items: BOARD, diagrams: LAWS_DIAGRAMS, variant: 'full', field: 'laws', legend: LEGEND }}>
        <main>
          <Tools
            query={v.query}
            onQuery={v.setQuery}
            placeholder="규칙·용어 검색 (예: 오프사이드, 골킥, 9.15, 경고)"
            label="규칙 검색"
            nav={[['new', '2026/27 변경'], ['laws', '17개 조항'], ['restart', '재개 방법 표'], ['foul', '반칙과 징계'], ['gloss', '공식 용어집'], ['quiz', '상황 퀴즈']]}
          />
          <ProgressPanel m="laws" go={v.go} onReview={L.startReview} />

          {news.length > 0 && (
            <section className="cat" id="new">
              <h2>2026/27 시즌에는 경기 흐름과 선수 행동 규정이 강화되었다<SecCount m="laws" sec="new" done={p.done} /></h2>
              <p className="lead">2026년 7월 1일 시행. 2026 북중미 월드컵에서 처음 적용되었습니다.</p>
              <div className="cards">
                {news.map((n) => (
                  <Card key={n.id} id={n.id} title={n.title} en={n.en} dg={!!n.dg} on={on === n.id} done={!!p.done[n.id]} onSelect={onCard} tag={tagOf(n.dg, n.opt ? 'opt' : undefined)}>
                    <p>{n.body}</p>
                  </Card>
                ))}
              </div>
            </section>
          )}

          {laws.length > 0 && (
            <section className="cat" id="laws">
              <h2>경기 규칙은 17개 조항으로 이루어진다<SecCount m="laws" sec="laws" done={p.done} /></h2>
              <p className="lead">각 조항의 핵심 숫자와 재개 방법만 추렸습니다.</p>
              <div className="cards">
                {laws.map((l) => (
                  <Card key={l.id} id={l.id} title={l.title} en={l.en} pre={<span className="no">제{l.no}조</span>} dg={!!l.dg} on={on === l.id} done={!!p.done[l.id]} onSelect={onCard} tag={tagOf(l.dg)}>
                    <p>{l.summary}</p>
                    <ul>{l.points.map((x) => <li key={x}>{x}</li>)}</ul>
                  </Card>
                ))}
              </div>
            </section>
          )}

          {restart.length > 0 && (
            <section className="cat" id="restart">
              <h2>재개 방법마다 득점·거리·오프사이드 규칙이 다르다</h2>
              <p className="lead">헷갈리기 쉬운 여덟 가지 재개를 한 표로 비교합니다.</p>
              <StackTable head={RESTART_HEAD} rows={restart} />
            </section>
          )}

          {sev.length + fouls.length > 0 && (
            <section className="cat" id="foul">
              <h2>반칙의 강도가 카드 색을 정한다<SecCount m="laws" sec="foul" done={p.done} /></h2>
              <p className="lead">직접 프리킥 반칙(차징·차기·밀기·태클 등)은 세 단계로 평가합니다.</p>
              {sev.length > 0 && (
                <div className="scale">
                  {sev.map((s) => (
                    <div key={s.ko}>
                      <b>{s.ko}</b>
                      <EnName en={s.en} />
                      <p style={{ margin: '6px 0 0', fontSize: 15 }}>{s.desc}</p>
                      <div className="r">{s.color && <i style={{ background: s.color }} />}{s.result}</div>
                    </div>
                  ))}
                </div>
              )}
              <div className="cards">
                {fouls.map((c) => (
                  <Card key={c.id} id={c.id} title={c.title} en={c.en} dg={!!c.dg} on={on === c.id} done={!!p.done[c.id]} onSelect={onCard}>
                    {Array.isArray(c.body) ? <ul>{c.body.map((x) => <li key={x}>{x}</li>)}</ul> : <p>{c.body}</p>}
                  </Card>
                ))}
              </div>
            </section>
          )}

          {gloss.length > 0 && (
            <section className="cat" id="gloss">
              <h2>IFAB 공식 용어집은 판정 언어를 하나로 맞춘다<SecCount m="laws" sec="gloss" done={p.done} /></h2>
              <p className="lead">규칙서 부록 ‘Football terms’의 정의를 한국어로 옮겼습니다.</p>
              <div className="cards">
                {gloss.map((g) => (
                  <Card key={g.id} id={g.id} title={g.ko} en={g.en} on={on === g.id} done={!!p.done[g.id]} onSelect={onCard}>
                    <p>{g.def}</p>
                  </Card>
                ))}
              </div>
            </section>
          )}

          {!any && <p className="empty">검색과 일치하는 내용이 없습니다.</p>}
        </main>
        </CardPitchContext>
      </div>

      <Quiz key={L.quiz.key} title="이 상황, 주심은 어떻게 판정할까요" nextLabel="다음 상황" make={L.quiz.make} onAnswer={L.quiz.onAnswer} mode={L.quiz.mode} endText={L.quiz.endText} extra={L.quiz.extra} showWhy />

      <footer className="band">
        <p>규칙 원문을 한국어로 요약한 학습용 자료입니다. 실제 판정과 대회 운영은 IFAB 원문과 각 대회 규정(대회 선택 사항 포함)을 따릅니다. 점선 태그 ‘대회 선택’은 대회가 채택해야 적용되는 항목입니다. 그림의 선수 배치는 예시입니다.</p>
        <p>
          출처: <a href="https://www.theifab.com/laws/latest/">IFAB Laws of the Game 2026/27</a> · <a href="https://theifab.com/law-changes/latest/">IFAB Law changes 26/27</a> ·{' '}
          <a href="https://www.theifab.com/laws/latest/glossary/football-terms">IFAB 용어집(Football terms)</a> · <a href="https://downloads.theifab.com/downloads/circular-31">IFAB 회람 31</a> ·{' '}
          <a href="https://downloads.theifab.com/downloads/circular-33?l=en">IFAB 회람 33</a> ·{' '}
          <a href="https://inside.fifa.com/refereeing/media-releases/ifab-introduces-further-measures-improve-match-flow-player-behaviour">FIFA 발표(2026.2)</a>
        </p>
      </footer>
      <ResumeToast scope="laws" last={p.last} onGo={() => p.last && v.go(p.last.id)} />
    </>
  );
}
