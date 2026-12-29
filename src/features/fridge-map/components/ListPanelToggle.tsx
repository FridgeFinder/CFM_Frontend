'use client';

import React from 'react';
import { ButtonBase, Tooltip } from '@mui/material';
import type { SxProps, Theme } from '@mui/material';
import {
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
} from '@mui/icons-material';
import { useAnalytics } from 'hooks/useAnalytics';
import { designColor } from 'theme/palette';

interface ListPanelToggleProps {
  open: boolean;
  onToggle: (open: boolean) => void;
  panelId: string;
  sx?: SxProps<Theme>;
}

export function ListPanelToggle({
  open,
  onToggle,
  panelId,
  sx,
}: ListPanelToggleProps): React.ReactElement {
  const { trackEvent } = useAnalytics();
  const label = open ? 'Hide fridge list' : 'Show fridge list';

  return (
    <Tooltip title={label} placement="bottom">
      <ButtonBase
        data-list-panel-toggle
        aria-label={label}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => {
          trackEvent({
            action: 'list_panel_toggle',
            category: 'fridge_browse',
            label: open ? 'close' : 'open',
          });
          onToggle(!open);
        }}
        sx={[
          {
            width: 40,
            height: 40,
            borderRadius: '50%',
            backgroundColor: 'transparent',
            color: 'text.secondary',
            transition: 'background-color 150ms, color 150ms',
            '&:hover': {
              backgroundColor: 'action.hover',
              color: 'text.primary',
            },
            '&.Mui-focusVisible': {
              outline: `2px solid ${designColor.blue.interactive}`,
              outlineOffset: 2,
            },
          },
          ...(Array.isArray(sx) ? sx : [sx]),
        ]}
      >
        {open ? <ChevronLeftIcon /> : <ChevronRightIcon />}
      </ButtonBase>
    </Tooltip>
  );
}
