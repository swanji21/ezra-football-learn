import { useCallback, useRef } from 'react';
import ModuleHeader from '../components/ModuleHeader';
import Board, { Key, type BoardItem } from '../components/Board';
import { CardPitchContext } from '../components/CardPitch';
import Card, { Tag } from '../components/Card';
import Tools from '../components/Tools';
import Quiz from '../components/Quiz';
import { shuffle } from '../lib/quiz';
import { useModuleLearning } from '../lib/useModuleLearning';
import ProgressPanel from '../components/ProgressPanel';
import ResumeToast from '../components/ResumeToast';
import SecCount from '../components/SecCount';
import StackTable from '../components/StackTable';
import { AGE, COACH, COMPARE, EIGHT_CHIPS, EIGHT_FIRST, EIGHT_QUIZ, FORMATIONS, GK_RULES, LEAGUE, RULES, STUDY } from '../content/eight';
import type { QuizItem } from '../content/types';
import { EIGHT_DIAGRAMS } from '../diagrams/eight';
import { matches, useModuleView } from '../lib/useModuleView';
import { fixedQuestion } from '../lib/quiz';

const BOARD: Record<string, BoardItem> = {
  ...Object.fromEntries(RULES.map((r) => [r.id, { title: `${r.no}조 ${r.title}`, desc: r.summary, dg: r.dg }])),
  ...Object.fromEntries(GK_RULES.map((g) => [g.id, { title: g.title, desc: g.body, dg: g.dg }])),
  ...Object.fromEntries(FORMATIONS.map((f) => [f.id, { title: '대형 예시 ' + f.name, desc: f.desc, dg: f.id }])),
};
const CMP_HEAD = ['항목', '8인제 (KFA)', '11인제 (IFAB)'];
const studyLine = (d: (typeof STUDY)[number]) =>
  `${d.k8.toLocaleString()}${d.unit} vs ${d.k11.toLocaleString()}${d.unit} · +${Math.round((d.k8 / d.k11 - 1) * 100)}%`;

const LEGEND = (
  <>
    <Key color="var(--yel)">우리 팀(→)</Key>
    <Key color="var(--red)">상대 팀</Key>
    <Key color="#fff">볼</Key>
  </>
);

export default function Eight() {
  const v = useModuleView(BOARD, EIGHT_FIRST);
  const { q, show, on } = v;

  const order = useRef<QuizItem[]>([]);
  const make = useCallback(() => {
    if (!order.current.length) order.current = shuffle(EIGHT_QUIZ);
    return fixedQuestion(order.current.pop()!);
  }, []);

  const L = useModuleLearning('eight', v, make);
  const { onCard, p } = L;

  const study = STUDY.filter((d) => matches(q, d.label, studyLine(d)));
  const cmp = COMPARE.filter((r) => matches(q, r.item, r.k8, r.k11));
  const rules = RULES.filter((r) => matches(q, `${r.no}조`, r.title, r.summary, r.points, r.dg ? '그림 보기' : ''));
  const gk = GK_RULES.filter((g) => matches(q, g.title, g.body, g.dg ? '그림 보기' : '확인 필요'));
  const coach = COACH.filter((c) => matches(q, c.title, c.body));
  const league = LEAGUE.filter((r) => matches(q, r));
  const age = AGE.filter((r) => matches(q, r));
  const form = FORMATIONS.filter((f) => matches(q, f.name, f.desc, '배치 보기'));
  const any = [study, cmp, rules, gk, coach, league, age, form].some((x) => x.length);

  return (
    <>
      <ModuleHeader
        title="8인제 축구 가이드"
        intro="대한축구협회(KFA) 8인제 경기 규칙과 2026 초중고리그·i-League 운영 규정을 바탕으로, 초등부(U-12) 8대8 경기의 규격, 교체, 골키퍼 특별 규정, 지도자 규정을 정리했습니다. 11인제(IFAB 규칙)와 다른 점은 따로 표시했습니다."
        stats={[['8명', '골키퍼 포함'], ['25분×2', '전·후반'], ['4호', '사용구']]}
      />
      <div className="wrap eight">
        <Board
          ref={v.boardRef}
          variant="eight"
          field="eight"
          diagrams={EIGHT_DIAGRAMS}
          item={v.item}
          label="8인제 경기장 그림"
          legend={LEGEND}
          chips={EIGHT_CHIPS}
          active={v.sel}
          onChip={(id) => show(id)}
        />
        <CardPitchContext value={{ narrow: v.narrow, opened: v.opened, items: BOARD, diagrams: EIGHT_DIAGRAMS, variant: 'eight', field: 'eight', legend: LEGEND }}>
        <main>
          <Tools
            query={v.query}
            onQuery={v.setQuery}
            placeholder="검색 (예: 골킥, 교체, 7m, 승부차기, 코칭)"
            label="검색"
            nav={[['why', '왜 8인제인가'], ['cmp', '11인제와 비교'], ['rules', '8인제 규칙'], ['gk', '골키퍼 특별 규정'], ['coach', '지도자 규정'], ['league', '리그 운영'], ['age', '연령별 경기 형태'], ['form', '대형 예시'], ['quiz', '퀴즈']]}
          />
          <ProgressPanel m="eight" go={v.go} onReview={L.startReview} />

          {study.length > 0 && (
            <section className="cat" id="why">
              <h2>8인제는 한 선수가 볼을 만지는 횟수를 늘린다</h2>
              <p className="lead">KFA가 2017년 파주NFC에서 같은 유소년 선수들로 비교한 결과(선수 1인당, 언론 보도 기준)입니다. 2019년부터 초등리그에 본격 도입되었습니다.</p>
              <div className="bars">
                <div className="blegend">
                  <span><i style={{ background: 'var(--green)' }} />8인제</span>
                  <span><i style={{ background: 'var(--bar2)' }} />11인제</span>
                </div>
                {study.map((d) => {
                  const m = Math.max(d.k8, d.k11);
                  return (
                    <div className="bar" key={d.label}>
                      <div className="t">{d.label}<span>{studyLine(d)}</span></div>
                      <div className="track">
                        <i className="k8" style={{ width: (d.k8 / m) * 100 + '%' }} />
                        <i className="k11" style={{ width: (d.k11 / m) * 100 + '%' }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {cmp.length > 0 && (
            <section className="cat" id="cmp">
              <h2>경기장과 거리 숫자가 11인제와 거의 다 다르다</h2>
              <p className="lead">초록색 굵은 글씨는 11인제와 다른 항목입니다.</p>
              <StackTable head={CMP_HEAD} rows={cmp.map((r) => [r.item, r.k8, r.k11])} diff={(i, j) => j === 1 && cmp[i].diff} />
            </section>
          )}

          {rules.length > 0 && (
            <section className="cat" id="rules">
              <h2>KFA 8인제 규칙은 13개 조항으로 정리된다<SecCount m="eight" sec="rules" done={p.done} /></h2>
              <p className="lead">KFA 8인제 경기 규칙(2022.12 개정본)과 2026 대회 규정을 합쳐 조항별로 정리했습니다.</p>
              <div className="cards">
                {rules.map((r) => (
                  <Card key={r.id} id={r.id} title={r.title} pre={<span className="no">{r.no}조</span>} dg={!!r.dg} on={on === r.id} done={!!p.done[r.id]} onSelect={onCard} tag={r.dg ? <Tag kind="d">그림 보기</Tag> : null}>
                    <p>{r.summary}</p>
                    <ul>{r.points.map((x) => <li key={x}>{x}</li>)}</ul>
                  </Card>
                ))}
              </div>
            </section>
          )}

          {gk.length > 0 && (
            <section className="cat" id="gk">
              <h2>골키퍼 특별 규정은 짧은 빌드업을 유도한다<SecCount m="eight" sec="gk" done={p.done} /></h2>
              <p className="lead">‘유소년 기술발전 특별규정’과 i-League 2026 제16·17조의 내용입니다. 11인제에는 없는 8인제만의 규칙입니다.</p>
              <div className="cards">
                {gk.map((g) => (
                  <Card key={g.id} id={g.id} title={g.title} dg={!!g.dg} on={on === g.id} done={!!p.done[g.id]} onSelect={onCard} tag={g.dg ? <Tag kind="d">그림 보기</Tag> : <Tag kind="k">확인 필요</Tag>}>
                    <p>{g.body}</p>
                  </Card>
                ))}
              </div>
            </section>
          )}

          {coach.length > 0 && (
            <section className="cat" id="coach">
              <h2>경기 중 지도는 격려와 짧은 위치 조정만 허용된다<SecCount m="eight" sec="coach" done={p.done} /></h2>
              <p className="lead">아이들이 스스로 판단하며 뛰게 하려는 취지의 규정입니다.</p>
              <div className="cards">
                {coach.map((c) => (
                  <Card key={c.id} id={c.id} title={c.title} on={on === c.id} done={!!p.done[c.id]} onSelect={onCard}>
                    <p>{c.body}</p>
                  </Card>
                ))}
              </div>
            </section>
          )}

          {league.length > 0 && (
            <section className="cat" id="league">
              <h2>2026 초등리그는 6명 미만이면 몰수로 처리한다</h2>
              <p className="lead">2026 전국 초중고 축구리그 운영규정 중 초등부에 해당하는 운영 기준입니다.</p>
              <StackTable head={['항목', '내용']} rows={league} />
            </section>
          )}

          {age.length > 0 && (
            <section className="cat" id="age">
              <h2>8인제는 4인제·6인제 다음 단계다</h2>
              <p className="lead">2026 i-League 기준 연령별 경기 형태입니다. 모두 1심제, 휴식 10분 이내이며 지역에 따라 조정될 수 있습니다.</p>
              <StackTable head={['연령', '형태', '경기장', '볼', '오프사이드']} rows={age} />
            </section>
          )}

          {form.length > 0 && (
            <section className="cat" id="form">
              <h2>8인제 대형은 골키퍼 + 7명을 세 줄로 나눈다<SecCount m="eight" sec="form" done={p.done} /></h2>
              <p className="lead">규칙이 아니라 현장에서 자주 쓰는 대형 예시입니다. 카드를 누르면 배치가 그려집니다.</p>
              <div className="cards">
                {form.map((f) => (
                  <Card key={f.id} id={f.id} title={f.name} dg on={on === f.id} done={!!p.done[f.id]} onSelect={onCard} tag={<Tag kind="d">배치 보기</Tag>}>
                    <p>{f.desc}</p>
                  </Card>
                ))}
              </div>
            </section>
          )}

          {!any && <p className="empty">검색과 일치하는 내용이 없습니다.</p>}
        </main>
        </CardPitchContext>
      </div>

      <Quiz key={L.quiz.key} title="8인제 경기, 이 상황은 어떻게 될까요" nextLabel="다음 상황" make={L.quiz.make} onAnswer={L.quiz.onAnswer} mode={L.quiz.mode} endText={L.quiz.endText} extra={L.quiz.extra} showWhy />

      <footer className="band">
        <p>KFA 문서를 요약한 학습용 자료입니다. 규칙 문서(2022.12)와 대회 운영 규정(2026)이 다를 때는 대회 규정이 우선하며, 지역 리그는 시간·규격을 조정할 수 있습니다. 출전 전 해당 대회 요강을 꼭 확인하세요. 그림의 박스 너비와 선수 배치는 예시입니다.</p>
        <p>
          출처: <a href="https://img.kfa.or.kr/data_rule/kfa_regulationofthe8vs8game_2022122601.pdf">KFA 8인제 경기 규칙(2022.12)</a> ·{' '}
          <a href="https://img.kfa.or.kr/data_rule/youth_rule_2026_01.pdf">2026 전국 초중고 축구리그 운영규정</a> ·{' '}
          <a href="https://img.kfa.or.kr/data_rule/ileague_regulation_2026_01.pdf">2026 i-League 경기규정</a> ·{' '}
          <a href="https://www.jjan.kr/articleAmp/20181120655398">전북일보(2018) 8인제·11인제 비교 연구 보도</a> ·{' '}
          <a href="https://www.theifab.com/laws/latest/">IFAB Laws of the Game 2026/27</a>
        </p>
      </footer>
      <ResumeToast scope="eight" last={p.last} onGo={() => p.last && v.go(p.last.id)} />
    </>
  );
}
