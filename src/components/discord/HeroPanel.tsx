"use client";
/* eslint-disable @next/next/no-img-element -- remote Spotify/Discord CDN images on a static export */

import { activityImageUrl, formatTime, noLongDash, visibleActivities, type Song } from "@/lib/discord";
import { useUi } from "@/lib/locale";
import { dayNote, useWarsawTime } from "@/lib/ui";
import { StatusBadge } from "../skyt/Primitives";
import { Icon, NoteGlyph, StatusMark } from "./DiscordCard";
import { useDiscord, useNow } from "./DiscordProvider";

/**
 * The hero's right column: what is true right now. Local time in Poland, Discord status,
 * the song (Spotify or Apple Music) or game in progress, the project being built and availability.
 */
export function HeroPanel({
  project,
  availability,
  discordHref,
}: {
  project: { name: string; href: string };
  availability: string;
  discordHref: string;
}) {
  const t = useUi();
  const time = useWarsawTime();
  const { presence, songs, loading } = useDiscord();
  const song = songs.reduce<Song | null>((a, b) => (a && a.start >= b.start ? a : b), null);
  const now = useNow(Boolean(song));
  const game = presence ? visibleActivities(presence.activities).find((a) => a.type === 0) : null;
  const total = song ? song.end - song.start : 0;
  const elapsed = song && now ? Math.min(total, Math.max(0, now - song.start)) : 0;
  const gameArt = game ? activityImageUrl(game) : null;

  return (
    <aside className="hp" aria-label={t.now}>
      <div className="hp__head">
        <span>{t.now}</span>
        <span className="hp__time">
          {t.country}{" "}
          <b>
            {time ? (
              <>
                {time.text.slice(0, 2)}
                <i className="hp__colon">:</i>
                {time.text.slice(3)}
              </>
            ) : (
              "--:--"
            )}
          </b>
        </span>
      </div>
      {time && <p className="hp__note">{dayNote(time.hour, t.day)}</p>}

      <a className="hp__row hp__discord" href={discordHref} target="_blank" rel="noopener noreferrer">
        <span className="hp__label">Discord</span>
        {presence ? (
          <span className="hp__status">
            <StatusMark status={presence.discord_status} size={8} />
            {t.discord.status[presence.discord_status]}
          </span>
        ) : (
          <span className="hp__status hp__faint">{loading ? `${t.connecting}…` : t.unavailable}</span>
        )}
      </a>

      {song ? (
        <a key={song.id} className="hp__row hp__media dc-enter" href={song.href ?? discordHref} target="_blank" rel="noopener noreferrer">
          <span className="hp__art">{song.art ? <img src={song.art} alt="" /> : <NoteGlyph size={16} />}</span>
          <span className="hp__media-text">
            <span className="hp__label">{`${t.listening}, ${noLongDash(song.app)}`}</span>
            <span className="hp__title">{noLongDash(song.title)}</span>
            <span className="hp__sub">{noLongDash(song.artist)}</span>
            {song.start > 0 && total > 0 && (
              <span className="hp__bar" role="img" aria-label={`${formatTime(elapsed)} ${t.of} ${formatTime(total)}`}>
                <span style={{ transform: `scaleX(${elapsed / total})` }} />
              </span>
            )}
          </span>
        </a>
      ) : game ? (
        <div className="hp__row hp__media dc-enter">
          <span className="hp__art">{gameArt ? <img src={gameArt} alt="" /> : <Icon name="game" size={18} />}</span>
          <span className="hp__media-text">
            <span className="hp__label">{t.playing}</span>
            <span className="hp__title">{noLongDash(game.name)}</span>
            {game.details && <span className="hp__sub">{noLongDash(game.details)}</span>}
          </span>
        </div>
      ) : null}

      <a className="hp__row" href={project.href} target="_blank" rel="noopener noreferrer">
        <span className="hp__label">{t.building}</span>
        <span className="hp__value">
          {project.name} <span aria-hidden="true">↗</span>
        </span>
      </a>
      <div className="hp__row">
        <span className="hp__label">{t.availability}</span>
        <StatusBadge status="live" className="hp__avail">
          {availability}
        </StatusBadge>
      </div>
    </aside>
  );
}
