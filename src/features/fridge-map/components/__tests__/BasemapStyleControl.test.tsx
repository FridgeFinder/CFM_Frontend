import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { BasemapStyleControl } from '../BasemapStyleControl';

const mockTrackEvent = jest.fn();

jest.mock('hooks/useAnalytics', () => ({
  useAnalytics: () => ({ trackEvent: mockTrackEvent }),
}));

it('offers map styles and reports a selected style', () => {
  const onChange = jest.fn();
  render(<BasemapStyleControl value="fridgeFinder2" onChange={onChange} />);

  fireEvent.click(screen.getByRole('button', { name: 'Choose map style' }));

  expect(screen.getByText('Apple Inspired')).toBeInTheDocument();
  expect(screen.getByText('FridgeFinder 2.0')).toBeInTheDocument();
  expect(screen.getByText('Friendly')).toBeInTheDocument();
  expect(screen.getByText('Pop Gallery')).toBeInTheDocument();

  fireEvent.click(screen.getByRole('menuitem', { name: /Pop Gallery/ }));

  expect(onChange).toHaveBeenCalledWith('popGallery');
  expect(mockTrackEvent).toHaveBeenCalledWith({
    action: 'map_style_select',
    category: 'fridge_browse',
    label: 'popGallery',
  });
});

it.each([
  ['Apple Inspired', 'appleInspired'],
  ['FridgeFinder 2.0', 'fridgeFinder2'],
  ['Pop Gallery', 'popGallery'],
  ['Papel Picado', 'papelPicado'],
])('selects the %s map style', (label, styleId) => {
  const onChange = jest.fn();
  render(<BasemapStyleControl value="fridgeFinder2" onChange={onChange} />);
  fireEvent.click(screen.getByRole('button', { name: 'Choose map style' }));
  fireEvent.click(screen.getByRole('menuitem', { name: new RegExp(label) }));
  expect(onChange).toHaveBeenCalledWith(styleId);
});
