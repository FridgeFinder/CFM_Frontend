'use client';

import React from 'react';
import { Box, Fab, Menu, MenuItem, Tooltip, Typography } from '@mui/material';
import { LayersOutlined as LayersIcon } from '@mui/icons-material';
import { useAnalytics } from 'hooks/useAnalytics';
import { designColor } from 'theme/palette';
import { mapStyleOptions } from '../config/mapStyles';
import type { MapStyleId } from '../config/mapStyles';

export function BasemapStyleControl({
  value,
  onChange,
}: {
  value: MapStyleId;
  onChange: (style: MapStyleId) => void;
}): React.ReactElement {
  const [anchorEl, setAnchorEl] = React.useState<HTMLElement | null>(null);
  const { trackEvent } = useAnalytics();
  const menuId = React.useId();

  const closeMenu = () => setAnchorEl(null);

  return (
    <>
      <Tooltip title="Choose map style" placement="left">
        <Box
          onMouseDown={(event) => event.stopPropagation()}
          onTouchStart={(event) => event.stopPropagation()}
        >
          <Fab
            size="medium"
            aria-label="Choose map style"
            aria-controls={anchorEl ? menuId : undefined}
            aria-expanded={Boolean(anchorEl)}
            onClick={(event) => setAnchorEl(event.currentTarget)}
            sx={{
              backgroundColor: 'white',
              color: 'text.secondary',
              boxShadow: '0 2px 6px rgba(0,0,0,0.18)',
              width: 48,
              height: 48,
              '&:hover': { backgroundColor: 'white' },
            }}
          >
            <LayersIcon sx={{ fontSize: 24 }} />
          </Fab>
        </Box>
      </Tooltip>
      <Menu
        id={menuId}
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={closeMenu}
        anchorOrigin={{ vertical: 'top', horizontal: 'left' }}
        transformOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        slotProps={{
          paper: {
            sx: {
              minWidth: 250,
              maxHeight: 'min(70vh, 560px)',
              borderRadius: 2,
              boxShadow: '0 8px 28px rgba(0,0,0,0.18)',
            },
          },
        }}
      >
        <Typography
          variant="overline"
          sx={{ display: 'block', px: 2, pt: 1, color: 'text.secondary' }}
        >
          Map style
        </Typography>
        {mapStyleOptions.map((option) => (
          <MenuItem
            key={option.id}
            selected={value === option.id}
            onClick={() => {
              onChange(option.id);
              trackEvent({
                action: 'map_style_select',
                category: 'fridge_browse',
                label: option.id,
              });
              closeMenu();
            }}
            sx={{
              gap: 1.5,
              py: 1.25,
              '&.Mui-selected': {
                backgroundColor: `${designColor.blue.pale}80`,
              },
              '&.Mui-selected:hover': {
                backgroundColor: `${designColor.blue.pale}cc`,
              },
            }}
          >
            <Box
              aria-hidden="true"
              sx={{
                width: 36,
                height: 36,
                flexShrink: 0,
                borderRadius: 1,
                border: '1px solid rgba(0,0,0,0.12)',
                background: option.swatch,
              }}
            />
            <Box>
              <Typography variant="body2" fontWeight={700}>
                {option.label}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {option.description}
              </Typography>
            </Box>
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}
