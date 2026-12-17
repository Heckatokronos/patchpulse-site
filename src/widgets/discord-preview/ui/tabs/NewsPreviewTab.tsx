"use client";

import React from "react";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Divider from "@mui/material/Divider";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import type { PublicArticle } from "@/entities/bot";
import { formatCategoryBadge, GAME_META, SafeMarkdown } from "@/entities/news";
import { GAME_KEYS, safeHttpUrl, safeImageUrl, type GameKey } from "@/shared";
import { useLocale } from "@/shared/lib/i18n";
import { dcBtnSx, dcCardSx, dcDividerSx } from "../styles";

interface NewsPreviewTabProps {
  game: GameKey;
  onSelectGame: (game: GameKey) => void;
  article: PublicArticle | null;
  onOpenArticle: (article: PublicArticle) => void;
}

export function NewsPreviewTab({
  game,
  onSelectGame,
  article,
  onOpenArticle,
}: NewsPreviewTabProps) {
  const { locale, t } = useLocale();
  const gameInfo = GAME_META[game];
  const safeArticleHref = article ? safeHttpUrl(article.url) : null;
  const safeArticleImg = article ? safeImageUrl(article.image_url) : null;
  const fullBody = article ? article.full_description || article.description : "";
  const isPreviewClamped =
    article !== null &&
    (article.description.length > 180 || article.description.split("\n").length > 4);
  const hasMoreDetails =
    article !== null &&
    fullBody.trim().length > 0 &&
    (isPreviewClamped || fullBody.length > article.description.length + 40);

  return (
    <Paper className="dc-card" sx={dcCardSx(gameInfo.borderVar)}>
      <Stack direction="row" spacing={0.75} useFlexGap sx={{ flexWrap: "wrap" }}>
        {GAME_KEYS.map((g) => {
          const active = game === g;
          return (
            <Chip
              key={g}
              size="small"
              label={GAME_META[g].label}
              onClick={() => onSelectGame(g)}
              aria-pressed={active}
              variant={active ? "filled" : "outlined"}
              sx={{
                height: 24,
                fontFamily: "var(--pp-font-mono), monospace",
                fontSize: "0.7rem",
                bgcolor: active ? "rgba(255,255,255,0.14)" : "rgba(255,255,255,0.03)",
                color: active ? "#f2f3f5" : "#b5bac1",
                borderColor: active ? "rgba(255,255,255,0.24)" : "rgba(255,255,255,0.1)",
              }}
            />
          );
        })}
      </Stack>

      <div className="dc-cover">
        <img
          src={safeArticleImg ?? "/assets/patch-cover.svg"}
          alt={article?.title ?? t.preview.coverAltFallback}
          width={480}
          height={94}
          fetchPriority="high"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={(e) => {
            if (!e.currentTarget.src.endsWith("/assets/patch-cover.svg")) {
              e.currentTarget.src = "/assets/patch-cover.svg";
            }
          }}
        />
      </div>

      {article ? (
        <>
          <div>
            <div className="dc-sub">
              {gameInfo.badge} • {formatCategoryBadge(article.category, locale)}
            </div>
            <div className="dc-title">{article.title}</div>
          </div>
          <Divider sx={dcDividerSx} />
          <div className={`dc-scroll-preview${isPreviewClamped ? " is-clamped" : ""}`}>
            <SafeMarkdown text={article.description} maxLines={6} />
          </div>
          {hasMoreDetails && <div className="dc-sub">{t.preview.truncatedHint}</div>}
          <Divider sx={dcDividerSx} />
          <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: "wrap" }}>
            {hasMoreDetails && (
              <Button size="small" onClick={() => onOpenArticle(article)} sx={dcBtnSx}>
                {t.preview.readMore}
              </Button>
            )}
            {safeArticleHref && (
              <Button
                size="small"
                href={safeArticleHref}
                target="_blank"
                rel="noopener noreferrer"
                sx={dcBtnSx}
              >
                {t.preview.openOriginal}
              </Button>
            )}
          </Stack>
        </>
      ) : (
        <Typography className="dc-text">
          {t.preview.emptyNewsPrefix} {gameInfo.label} {t.preview.emptyNewsSuffix}
        </Typography>
      )}
    </Paper>
  );
}
