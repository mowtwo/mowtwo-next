import { useRef, useState } from 'react'
import { useLocale } from '../i18n/context'
import { STARS } from './areas/rules'
import { PEOPLE } from './people'
import type { Cloud } from './cloud'
import { clean, type Save } from './save'

type Props = { save: Save; cloud: Cloud; onImport: (s: Save) => void }

/** the save: where it is, taking it with you, and signing in */
export default function SavePanel({ save, cloud, onImport }: Props) {
  const { t, locale } = useLocale()
  const file = useRef<HTMLInputElement>(null)
  const [note, setNote] = useState<string | null>(null)
  const [sure, setSure] = useState(false)

  const line = (s: Save) =>
    [t(PEOPLE[s.hero].name), t(STARS.find((a) => a.go === s.area)!.name), s.at ? new Date(s.at).toLocaleString(locale === 'zh' ? 'zh-CN' : 'en', { dateStyle: 'medium', timeStyle: 'short' }) : null].filter(Boolean).join(' · ')

  const download = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify({ ...save, synced: undefined }, null, 2)], { type: 'application/json' }))
    const a = Object.assign(document.createElement('a'), { href: url, download: 'm2-secret-base.json' })
    a.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    setNote(t({ en: 'Saved to a file.', zh: '已导出成文件。' }))
  }
  const open = async (f: File | undefined) => {
    if (!f) return
    let s: Save | null = null
    try {
      if (f.size < 20000) s = clean(JSON.parse(await f.text()))
    } catch {
      /* not JSON */
    }
    if (!s) return setNote(t({ en: 'That file is not a save from this game.', zh: '这个文件不是本游戏的存档。' }))
    onImport(s)
    setNote(t({ en: 'Save loaded.', zh: '存档已导入。' }))
  }
  const leave = async (forget: boolean) => {
    setSure(false)
    const ok = await cloud.leave(forget)
    setNote(ok ? (forget ? t({ en: 'Cloud save deleted. This browser still has its own.', zh: '云端存档已删除，本机的还在。' }) : null) : t({ en: 'That did not work. Try again.', zh: '没有成功，请再试一次。' }))
  }

  return (
    <>
      <h1>{t({ en: 'Your save', zh: '存档' })}</h1>
      <p>{line(save)}</p>
      <p>{t({ en: 'It is kept in this browser by itself. Clearing site data removes it.', zh: '会自动存在这个浏览器里。清除网站数据会把它一起删掉。' })}</p>
      <div className="base-out">
        <button onClick={download}>{t({ en: 'Export', zh: '导出存档' })}</button>
        <button onClick={() => file.current?.click()}>{t({ en: 'Import', zh: '导入存档' })}</button>
        <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => { void open(e.target.files?.[0]); e.target.value = '' }} />
      </div>
      {note && <p role="status">{note}</p>}

      {cloud.state !== 'off' && <h2>{t({ en: 'Cloud save', zh: '云存档' })}</h2>}
      {cloud.state === 'out' && (
        <>
          <p>{t({ en: 'Sign in with GitHub to carry on from another device. We only read your public name and picture, and ask for no access to your repositories.', zh: '用 GitHub 登录，换台设备也能接着玩。只读取你公开的用户名和头像，不会要任何仓库权限。' })}</p>
          <div className="base-out">
            <a href={`/api/base/login?lang=${locale}`}>{t({ en: 'Sign in with GitHub', zh: '用 GitHub 登录' })}</a>
          </div>
        </>
      )}
      {cloud.state === 'in' && cloud.user && (
        <>
          <p className="base-who">
            <img src={cloud.user.avatar} alt="" width={32} height={32} referrerPolicy="no-referrer" />
            <b>{cloud.user.login}</b>
            {!cloud.other && <span>{cloud.sync === 'ok' ? t({ en: 'Synced', zh: '已同步' }) : cloud.sync === 'busy' ? t({ en: 'Syncing…', zh: '同步中…' }) : t({ en: 'Could not sync. It tries again when something changes.', zh: '同步失败，下次有改动时会再试。' })}</span>}
          </p>
          {cloud.other && (
            <>
              <p>{t({ en: 'This browser and the cloud have different saves. Which one do you want to keep?', zh: '本机和云端的存档不一样，要保留哪一个？' })}</p>
              <div className="base-out">
                <button onClick={() => cloud.choose(true)}>{t({ en: 'Cloud', zh: '用云端的' })}<small>{line(cloud.other)}</small></button>
                <button onClick={() => cloud.choose(false)}>{t({ en: 'This browser', zh: '用本机的' })}<small>{line(save)}</small></button>
              </div>
            </>
          )}
          {sure ? (
            <div className="base-out">
              <button onClick={() => void leave(true)}>{t({ en: 'Yes, delete it and sign out', zh: '确定删除并退出' })}</button>
              <button onClick={() => setSure(false)}>{t({ en: 'Keep it', zh: '不删了' })}</button>
            </div>
          ) : (
            <p className="base-small">
              <button onClick={() => void leave(false)}>{t({ en: 'Sign out', zh: '退出登录' })}</button>
              <button onClick={() => setSure(true)}>{t({ en: 'Delete cloud save', zh: '删除云端存档' })}</button>
            </p>
          )}
        </>
      )}
    </>
  )
}
