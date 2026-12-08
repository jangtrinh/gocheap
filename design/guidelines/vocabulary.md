# Vocabulary

## Colour roles

Each role is played by the project's own token. Use the token, never a raw colour.

<!-- ds-guidelines:generated id=vocabulary.roles sha=7d3b52e74a2b -->
- accent → `token:color.accent`, `token:color.accent-foreground` (#FFC630, #000000)
- background → `token:color.background`, `token:color.surface-gold-tint`, `token:color.surface-indigo-tint` (#FFFFFF, #FEECD1, #EDE7F4)
- border → `token:color.border`, `token:color.border-strong`, `token:color.border-subtle` (#D2D2D7, #B3BBBF, #F5F5F5)
- card → `token:color.card`, `token:color.card-foreground` (#FFFFFF, #1A1A1A)
- destructive → `token:color.destructive`, `token:color.destructive-foreground`, `token:color.destructive-surface` (#DC2626, #FFFFFF, #FEE2E2)
- foreground → `token:color.foreground` (#1A1A1A)
- info → `token:color.info`, `token:color.info-foreground`, `token:color.info-surface` (#1D4ED8, #FFFFFF, #DBEAFE)
- input → `token:color.input` (#E3E6E8)
- muted → `token:color.background-subtle`, `token:color.muted`, `token:color.muted-foreground` (#F4F4F4, #F4F4F4, #5E5E5E)
- neutral → `token:color.neutral` (#4A4A4A)
- popover → `token:color.popover`, `token:color.popover-foreground` (#FFFFFF, #1A1A1A)
- primary → `token:color.primary`, `token:color.primary-foreground`, `token:color.primary-hover`, `token:primitive.brand-gold`, `token:primitive.brand-gold-hover`, `token:primitive.brand-gold-tint`, `token:primitive.brand-indigo`, `token:primitive.brand-indigo-tint`, `token:primitive.brand-lime`, `token:primitive.brand-violet`, `token:primitive.brand-yellow` (#F9A11B, #000000, #E5900F, #F9A11B, #E5900F, #FEECD1, #47118D, #EDE7F4, #FFFD6D, #9968D8, #FFC630)
- ring → `token:color.ring` (#47118D)
- secondary → `token:color.secondary`, `token:color.secondary-foreground` (#47118D, #FFFFFF)
- success → `token:color.success`, `token:color.success-foreground`, `token:color.success-surface` (#15803D, #FFFFFF, #DCFCE7)
- warning → `token:color.warning`, `token:color.warning-foreground`, `token:color.warning-surface` (#B45309, #FFFFFF, #FEF3C7)
<!-- /ds-guidelines:generated -->

## Forbidden colour pairs

Measured on declared token pairs only, not on rendered screens.

No declared foreground/surface pair falls below AA.

## Scales

Pick values from these scales; do not invent in-between values.

### duration (duration)

<!-- ds-guidelines:generated id=vocabulary.scale.duration sha=8d1332d54b91 -->
- `token:duration.base` → 240ms
- `token:duration.fast` → 150ms
- `token:duration.slow` → 360ms
<!-- /ds-guidelines:generated -->

### font (fontFamily)

<!-- ds-guidelines:generated id=vocabulary.scale.font sha=304fbd1ac533 -->
- `token:font.sans` → 'Be Vietnam Pro', system-ui, -apple-system, sans-serif
<!-- /ds-guidelines:generated -->

### font-family (fontFamily)

<!-- ds-guidelines:generated id=vocabulary.scale.font-family sha=e7d88c5d6420 -->
- `token:font-family.body` → 'Be Vietnam Pro', system-ui, -apple-system, sans-serif
- `token:font-family.display` → 'Be Vietnam Pro', system-ui, -apple-system, sans-serif
<!-- /ds-guidelines:generated -->

### font-size (dimension)

<!-- ds-guidelines:generated id=vocabulary.scale.font-size sha=28a7a46764f4 -->
- `token:font-size.4xl` → 24px
- `token:font-size.body` → 14px
- `token:font-size.body-lg` → 16px
- `token:font-size.caption` → 12px
- `token:font-size.display` → 24px
- `token:font-size.h1` → 20px
- `token:font-size.h2` → 18px
- `token:font-size.lg` → 18px
- `token:font-size.md` → 16px
- `token:font-size.micro` → 11px
- `token:font-size.sm` → 14px
- `token:font-size.title` → 16px
- `token:font-size.xs` → 12px
<!-- /ds-guidelines:generated -->

### font-weight (fontWeight)

<!-- ds-guidelines:generated id=vocabulary.scale.font-weight sha=965acaabce0a -->
- `token:font-weight.bold` → 700
- `token:font-weight.medium` → 500
- `token:font-weight.regular` → 400
- `token:font-weight.semibold` → 600
<!-- /ds-guidelines:generated -->

### line-height (dimension)

<!-- ds-guidelines:generated id=vocabulary.scale.line-height sha=f90dcfb8deab -->
- `token:line-height.body` → 20px
- `token:line-height.body-lg` → 24px
- `token:line-height.caption` → 16px
- `token:line-height.display` → 32px
- `token:line-height.h1` → 28px
- `token:line-height.h2` → 26px
- `token:line-height.micro` → 14px
- `token:line-height.title` → 24px
<!-- /ds-guidelines:generated -->

### radius (dimension)

<!-- ds-guidelines:generated id=vocabulary.scale.radius sha=b0cd4a1d57cd -->
- `token:radius.button` → 8px
- `token:radius.card` → 12px
- `token:radius.full` → 9999px
- `token:radius.lg` → 12px
- `token:radius.md` → 8px
- `token:radius.pill` → 9999px
- `token:radius.sm` → 4px
<!-- /ds-guidelines:generated -->

### space (dimension)

<!-- ds-guidelines:generated id=vocabulary.scale.space sha=e0188c7c5d02 -->
- `token:space.6` → 24px
<!-- /ds-guidelines:generated -->

### spacing (dimension)

<!-- ds-guidelines:generated id=vocabulary.scale.spacing sha=34b36e2bd6de -->
- `token:spacing.1` → 4px
- `token:spacing.2` → 8px
- `token:spacing.3` → 12px
- `token:spacing.4` → 16px
- `token:spacing.5` → 20px
- `token:spacing.6` → 24px
- `token:spacing.8` → 32px
- `token:spacing.10` → 40px
- `token:spacing.12` → 48px
<!-- /ds-guidelines:generated -->
