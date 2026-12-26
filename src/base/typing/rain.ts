/** Requests fall out of the sky; type one and it is dealt with. Rules only, no picture. */
export type Mode = 'pinyin' | 'words' | 'code'
export const MODES: Mode[] = ['pinyin', 'words', 'code']
/** what is written, and what has to be typed. A space is only there to be read */
export type Word = { show: string; keys: string }
const two = (s: string): Word[] => s.trim().split(/\s*\|\s*/).map((x) => { const i = x.indexOf(' '); return { show: x.slice(0, i), keys: x.slice(i + 1) } })
const one = (s: string): Word[] => s.trim().split(/\s+/).map((x) => ({ show: '', keys: x }))
const LIST: Record<Mode, { words: Word[]; bosses: Word[] }> = {
  pinyin: {
    words: two('上线 shang xian|改版 gai ban|加班 jia ban|需求 xu qiu|明天 ming tian|键盘 jian pan|开会 kai hui|咖啡 ka fei|泡面 pao mian|熬夜 ao ye|编译 bian yi|回滚 hui gun|甲方 jia fang|乙方 yi fang|报错 bao cuo|重启 chong qi|摸鱼 mo yu|代码 dai ma|注释 zhu shi|测试 ce shi|文档 wen dang|周报 zhou bao|排期 pai qi|风扇 feng shan|小黄鸭 xiao huang ya|毕业设计 bi ye she ji|奖状 jiang zhuang|答辩 da bian|宿舍 su she|食堂 shi tang|外卖 wai mai|拖鞋 tuo xie|耳机 er ji|鼠标 shu biao|屏幕 ping mu|充电 chong dian|网速 wang su|备份 bei fen|密码 mi ma|空格 kong ge|回车 hui che|手速 shou su|灵感 ling gan|睡觉 shui jiao|早八 zao ba|补觉 bu jiao|白板 bai ban|插座 cha zuo|轴体 zhou ti|键帽 jian mao'),
    bosses: two('还是第一版好 hai shi di yi ban hao|就改一个小地方 jiu gai yi ge xiao di fang|能不能今天上线 neng bu neng jin tian shang xian|五彩斑斓的黑 wu cai ban lan de hei|在我电脑上是好的 zai wo dian nao shang shi hao de|最终版真的不改了 zui zhong ban zhen de bu gai le'),
  },
  words: {
    words: one('rocket coffee window pillow yellow garden planet button dragon summer winter castle monkey noodle orange pencil quiet zebra umbrella village jacket kitchen library mountain engine follow guitar hammer island jungle keyboard lemon mirror needle ocean pocket question river shadow turtle uncle violin whisper yesterday adventure balloon camera dinner elephant fountain'),
    bosses: one('one-more-small-change can-we-ship-it-today the-first-one-was-better it-works-on-my-machine make-the-logo-bigger final-final-version-seven').map((w) => ({ show: '', keys: w.keys.replace(/-/g, ' ') })),
  },
  code: {
    words: one('const async await return import export function class extends while switch default typeof promise string number boolean undefined null array object filter reduce render commit branch merge rebase deploy docker server cache queue thread mutex socket packet kernel buffer lambda closure pointer struct vector module virtual static public private yield'),
    bosses: one('git-push-force-on-friday delete-from-users-without-where todo-remove-this-before-launch rm-minus-rf-node-modules catch-error-and-do-nothing while-true-try-again').map((w) => ({ show: '', keys: w.keys.replace(/-/g, ' ') })),
  },
}
export const [LIVES, WAVES] = [5, 6]
export type Foe = { id: number; show: string; keys: string; /** how many of them are done */ done: number; /** 0 … 1 across, 0 at the top and 1 on the keyboard */ x: number; y: number; fall: number; boss: boolean }
export type News = { kind: 'hit' | 'kill' | 'miss' | 'lost' | 'wave' | 'won' | 'over'; foe?: Foe }
export class Rain {
  foes: Foe[] = []
  aim: Foe | null = null
  lives = LIVES
  score = 0
  combo = 0
  longest = 0
  wave = 1
  typed = 0
  wrong = 0
  killed = 0
  /** seconds with something to type */
  time = 0
  state: 'play' | 'won' | 'over' = 'play'
  private left = 0
  private next = 0.6
  private n = 0
  private used: string[] = []
  readonly mode: Mode
  /** above one: more time. Thumbs need it */
  private ease: number
  private dice: () => number
  constructor(mode: Mode, ease = 1, dice: () => number = Math.random) { this.mode = mode; this.ease = ease; this.dice = dice; this.left = this.many() }
  private many() { return 5 + this.wave }
  private drop(boss: boolean) {
    const { words, bosses } = LIST[this.mode]
    // no two that start alike, or the first key would not know which one is meant
    const first = new Set(this.foes.map((f) => f.keys[f.done]))
    const all = (boss ? bosses : words).filter((w) => !this.used.includes(w.keys))
    const free = all.filter((w) => !first.has(w.keys[0]))
    const from = free.length ? free : all
    const w = from[Math.floor(this.dice() * from.length)]
    this.used.push(w.keys)
    if (this.used.length > 24) this.used.shift()
    let x = boss ? 0.5 : 0.12 + this.dice() * 0.76
    const near = this.foes.find((f) => f.y < 0.3 && Math.abs(f.x - x) < 0.3)
    if (near && !boss) x = near.x < 0.5 ? near.x + 0.38 : near.x - 0.38
    const long = w.keys.replace(/ /g, '').length
    this.foes.push({ id: this.n++, ...w, done: 0, x, y: 0, fall: (boss ? 9 + long * 0.62 : 10.5 - this.wave * 0.6 + long * 0.4) * this.ease, boss })
  }
  tick(dt: number): News[] {
    if (this.state !== 'play') return []
    const news: News[] = []
    this.time += dt
    this.next -= dt
    if (this.next <= 0) {
      if (this.left > 1) { this.left--; this.drop(false); this.next = (3.7 - this.wave * 0.2) * this.ease }
      // the last of a wave is a whole sentence, and comes alone
      else if (this.left === 1 && !this.foes.length) { this.left = 0; this.drop(true) }
      else if (!this.left && !this.foes.length) {
        if (this.wave === WAVES) { this.state = 'won'; return [{ kind: 'won' }] }
        this.wave++; this.left = this.many(); this.next = 1.6; news.push({ kind: 'wave' })
      }
    }
    for (const f of this.foes) f.y += dt / f.fall
    for (const f of this.foes.filter((q) => q.y >= 1)) {
      this.foes.splice(this.foes.indexOf(f), 1)
      if (this.aim === f) this.aim = null
      this.combo = 0
      this.lives--
      news.push({ kind: 'lost', foe: f })
      if (this.lives <= 0) { this.state = 'over'; news.push({ kind: 'over' }); break }
    }
    return news
  }
  /** one key, a to z */
  key(c: string): News | null {
    if (this.state !== 'play') return null
    const f = this.aim ?? [...this.foes].sort((a, b) => b.y - a.y).find((q) => q.keys[q.done] === c) ?? null
    if (!f && !this.foes.length) return null
    if (!f || f.keys[f.done] !== c) { this.wrong++; this.combo = 0; return { kind: 'miss' } }
    this.aim = f
    this.typed++
    f.done++
    while (f.keys[f.done] === ' ') f.done++
    if (f.done < f.keys.length) return { kind: 'hit', foe: f }
    this.foes.splice(this.foes.indexOf(f), 1)
    this.aim = null
    this.killed++
    this.combo++
    this.longest = Math.max(this.longest, this.combo)
    this.score += (f.boss ? 60 : 10) + f.keys.length * 2 + Math.min(20, this.combo) * 2
    return { kind: 'kill', foe: f }
  }
  /** wrong one: let go of it */
  release() { if (this.aim) { this.aim.done = 0; this.aim = null } }
  get perMinute() { return this.time > 2 ? Math.round(this.typed / (this.time / 60)) : 0 }
  get right() { return this.typed + this.wrong ? Math.round((this.typed / (this.typed + this.wrong)) * 100) : 100 }
}
