import { useCallback, useMemo } from 'react';
import ModuleHeader from '../components/ModuleHeader';
import Board, { Key, type BoardItem } from '../components/Board';
import Card, { Tag } from '../components/Card';
import Tools from '../components/Tools';
import Quiz, { shuffle, type QQuestion } from '../components/Quiz';
import { FIFA_CATS, FIFA_CHIPS, FIFA_FIRST, FIFA_FLOW, FIFA_QUIZ_EXCLUDE, FIFA_TERMS } from '../content/fifa';
import type { FifaTerm } from '../content/types';
import { FIFA_DIAGRAMS } from '../diagrams/fifa';
import { matches, useModuleView } from '../lib/useModuleView';

const BOARD: Record<string, BoardItem> = Object.fromEntries(FIFA_TERMS.map((t) => [t.id, { title: t.ko, en: t.en, desc: t.def, dg: t.dg }]));
const CHIPS = FIFA_CHIPS.map((c) => ({ id: c.id, label: c.label ?? FIFA_TERMS.find((t) => t.id === c.id)!.ko }));
const N_DG = FIFA_TERMS.filter((t) => t.dg).length;

/** 퀴즈: 정의를 보고 용어 맞히기. 오답 보기는 같은 분류에서 고른다(원본 규칙). */
const POOL = FIFA_TERMS.filter((t) => !t.nameOnly && !FIFA_QUIZ_EXCLUDE.includes(t.id));
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export function fifaQuestion(cur: FifaTerm): QQuestion {
  const same = POOL.filter((t) => t !== cur && t.cat === cur.cat && t.ko !== cur.ko);
  const others = shuffle(same.length >= 3 ? same : POOL.filter((t) => t !== cur)).slice(0, 3);
  const opts = shuffle([cur, ...others]);
  return {
    id: 'q-' + cur.id,
    prompt: cur.def.replace(new RegExp(esc(cur.ko.split(' ')[0]), 'g'), '○○'),
    options: opts.map((t) => ({ key: t.id, label: t.ko, sub: t.en })),
    answer: cur.id,
  };
}
const makeQuestion = () => fifaQuestion(POOL[Math.floor(Math.random() * POOL.length)]);

export default function Fifa() {
  const v = useModuleView(BOARD, FIFA_FIRST);
  const { q, show, on } = v;

  const onCard = useCallback((id: string) => show(id, true), [show]);

  const sections = useMemo(
    () =>
      FIFA_CATS.map((c) => ({
        ...c,
        terms: FIFA_TERMS.filter((t) => t.cat === c.id && matches(q, t.ko, t.en, t.def, t.nameOnly ? '명칭만 공개' : t.dg ? '그림 보기' : '')),
      })),
    [q],
  );
  const any = sections.some((s) => s.terms.length);

  return (
    <>
      <ModuleHeader
        title="FIFA 축구 언어 사전"
        intro="FIFA가 경기 분석의 공통 기준으로 만든 ‘FIFA Football Language’와 월드컵 EFI(Enhanced Football Intelligence) 지표의 공식 정의를 한국어로 옮겨 정리했습니다. 용어 카드를 누르면 전술판에 그림이 그려집니다."
        stats={[[FIFA_TERMS.length, '용어'], [N_DG, '그림 설명'], [FIFA_CATS.length, '분류']]}
      />
      <div className="wrap">
        <Board
          ref={v.boardRef}
          variant="full"
          field="fifa"
          diagrams={FIFA_DIAGRAMS}
          item={v.item}
          label="선택한 용어를 그린 축구장"
          legend={<>
            <Key color="var(--yel)">우리 팀(→ 공격 방향)</Key>
            <Key color="var(--red)">상대 팀</Key>
            <Key color="#fff">볼·패스</Key>
          </>}
          chips={CHIPS}
          active={v.sel}
          onChip={(id) => show(id)}
        />
        <main>
          <Tools
            query={v.query}
            onQuery={v.setQuery}
            placeholder="용어 검색 (예: 라인 브레이크, in behind, 압박)"
            label="용어 검색"
            nav={FIFA_CATS.map((c) => [c.id, c.nav])}
          />
          {sections.map((s) =>
            s.terms.length ? (
              <section className="cat" id={s.id} key={s.id}>
                <h2>{s.title}</h2>
                <p className="lead">{s.lead}</p>
                {s.id === 'frame' && (
                  <div className="flow">
                    {FIFA_FLOW.map((x) => <div key={x}>{x}</div>)}
                  </div>
                )}
                <div className="cards">
                  {s.terms.map((t) => (
                    <Card
                      key={t.id}
                      id={t.id}
                      title={t.ko}
                      en={t.en}
                      dg={!!t.dg}
                      on={on === t.id}
                      onSelect={onCard}
                      tag={t.nameOnly ? <Tag kind="n">명칭만 공개</Tag> : t.dg ? <Tag kind="d">그림 보기</Tag> : null}
                    >
                      <p>{t.def}</p>
                    </Card>
                  ))}
                </div>
              </section>
            ) : null,
          )}
          {!any && <p className="empty">검색과 일치하는 용어가 없습니다.</p>}
        </main>
      </div>

      <Quiz title="정의를 보고 용어를 맞혀 보세요" nextLabel="다음 문제" make={makeQuestion} />

      <footer className="band">
        <p>정의는 FIFA 원문을 한국어로 옮긴 것이며, 점선 태그 ‘명칭만 공개’는 FIFA 자료에 이름만 있고 정의가 공개되지 않은 항목입니다. 그림은 개념 이해를 위한 예시 배치(상대 4-4-2)입니다.</p>
        <p>
          출처: <a href="https://www.fifatrainingcentre.com/en/resources-tools/football-language/index.php">FIFA Training Centre – Football Language</a> ·{' '}
          <a href="https://www.fifatrainingcentre.com/media/native/world-cup-2022/Enhanced%20Football%20Intelligence%20EN.pdf">EFI 설명 문서(2022)</a> ·{' '}
          <a href="https://fifatrainingcentre.com/media/native/tournaments/womens-world-cup/2023/FIFA%20Enhanced%20Football%20Intelligence%20(EFI)%20Explainations_EN%20v1.1.pdf">EFI 설명 문서 v1.1(2023)</a> ·{' '}
          <a href="https://www.fifatrainingcentre.com/en/game/performance-analysis/football-language-analysis/the-fifa-football-language.php">The FIFA Football Language</a>
        </p>
      </footer>
    </>
  );
}
