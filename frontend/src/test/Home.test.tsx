/**
 * @vitest-environment jsdom
 */

import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import People from "../pages/People";

test('People 页面快照应该保持一致', async () => {
  //console.log('当前环境：', navigator.userAgent);
  const { container } =render(
    <MemoryRouter>
      <People />
    </MemoryRouter>,
  );

  await screen.findByText(/Biggs Darklighter/i);
  expect(container.firstChild).toMatchSnapshot();
  // 打印当前的 DOM 结构
  // screen.debug();
  // const planetElement = await screen.findByText(/planets/i);
  // expect(planetElement).toBeInTheDocument();
});
