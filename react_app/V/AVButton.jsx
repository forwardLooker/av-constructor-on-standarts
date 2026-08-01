import React from 'react';
import styled from 'styled-components';

const StandartButton = styled.button`
      display: inline-block;
      text-align: center;
      color: white;
      background-color: #1b1c1f;
      border-color: #1b1c1f;
      transition: 80ms cubic-bezier(0.33, 1, 0.68, 1);
      transition-property: color,background-color,box-shadow,border-color;
      padding: 5px 16px;
      font-size: 14px;
      font-weight: var(--base-text-weight-medium, 500);
      line-height: 20px;
      white-space: nowrap;
      vertical-align: middle;
      cursor: pointer;
      user-select: none;
      border: 1px solid;
      border-radius: 8px;
      appearance: none;
      
      &:hover {
        opacity: 0.90;
      }
      &:disabled {
        opacity: 0.20;
      }
    `;

export function AVButton(props) {
  return (
    <StandartButton {...props}>
      {props.children}
    </StandartButton>
  )
}
