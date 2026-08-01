import React, {useCallback, useEffect} from 'react';
import styled from 'styled-components';

import {UtilFunctions} from '../M/Fundamentals/10-UtilFunctions.js'

const ContextMenuItem = styled.div`
      &:hover {
        background: #98acc1;
      }
    `;

export function AVContextMenu(props) {
  const {
    items = [],
    contextMenuEvent = null,
    onItemSelectFunc = UtilFunctions.noop
  } = props;
  
  const _onCloseWithoutSelect = useCallback((e) => {
    window.removeEventListener('click', _onCloseWithoutSelect);
    if (!e.target.classList.contains('contextMenuItem')) {
      onItemSelectFunc(false);
    }
  })
  
  useEffect(() => {
    window.addEventListener('click', _onCloseWithoutSelect);
  }, [])
  
  return (
    <div
      className="pos-abs flex-1 col pad-2-0 z-index-1000000 font-size-14px bg-context-menu cursor-default"
      style={{
        top: contextMenuEvent.pageY + 'px',
        left: contextMenuEvent.pageX + 'px'
      }}
    >
      {items.map(meniItem => (
        <ContextMenuItem
          className="contextMenuItem pad-4-12"
          key={meniItem}
          onClick={e => onItemSelectFunc(meniItem)}
        >
          {meniItem}
        </ContextMenuItem>
      ))}
    </div>
  )

}
