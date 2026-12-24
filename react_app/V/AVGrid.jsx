import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useReducer, useRef, useState } from 'react';
import styled from 'styled-components';

import { UtilFunctions } from '../M/Fundamentals/10-UtilFunctions.js';
import { AVField } from "../VM/5-AVField.jsx";
import { AVIcon } from './icons/AVIcon.jsx';

const GridHeaderCell = styled.div`
      background-color: #686767;
      color: white;
      .grid-column:first-of-type & {
        border: 1px solid black;
      }
      .grid-column:not(:first-of-type) & {
        border-right: 1px solid black;
        border-top: 1px solid black;
        border-bottom: 1px solid black;
      }
    `;
const GridCell = styled.div`
      min-height: 2.2em;
      background-color: ${props => props.$rowItem._rowHover || props.$rowItem.selected ? '#8080802b' : 'inherit'};
      //&:hover {
      //  outline: 2px solid black;
      //}
      .grid-column:first-of-type & {
        border-right: 1px solid black;
        border-left: 1px solid black;
        border-bottom: 1px solid black;
      }
      .grid-column:not(:first-of-type) & {
        border-right: 1px solid black;
        border-bottom: 1px solid black;
      }
    `;

const CellComponent = forwardRef(function CellComponent(props, ref) {
  const [, forceUpdate] = useReducer(count => count + 1, 0);

  useImperativeHandle(ref, () => ({ forceUpdate }), [forceUpdate]);

  const forceUpdateRowCellsInItem = (rowItem) => {
    let itemCells = UtilFunctions.createArrFromObjFieldNamesContains('_cellVirtualDomComponent', rowItem);
    const colsWithInner = props.$grid.props.columns.filter(c => UtilFunctions.notEmpty(c.items) && c.dataType !== 'array');
    colsWithInner.forEach(c => {
      const innerCells = UtilFunctions.createArrFromObjFieldNamesContains('_cellVirtualDomComponent', rowItem[c.name]);
      itemCells = itemCells.concat(innerCells);
    })
    itemCells.forEach(cellComponent => cellComponent.forceUpdate())
  }

  return (
    <GridCell className="row pad-8"
      style={props.style}
      ref={props.refOnRootDiv}
      $rowItem={props.rowItem}
      onClick={e => {
        if (props.$grid.props.isRowSelectable) {
          const previousSelected = props.$grid.state._items.filter(i => i.selected);
          previousSelected.forEach(rowItem => {
            rowItem.selected = false;
            forceUpdateRowCellsInItem(rowItem);
          })

          props.rowItem.selected = true;
          forceUpdateRowCellsInItem(props.rowItem);
        }
        props.onClick(e);
      }}
      onContextMenu={props.onContextMenu}
      onMouseEnter={() => {
        props.rowItem._rowHover = true;
        forceUpdateRowCellsInItem(props.rowItem);
      }}
      onMouseLeave={() => {
        props.rowItem._rowHover = false;
        forceUpdateRowCellsInItem(props.rowItem);
      }}
    >{props.children}</GridCell>
  )
})

export const AVGrid = forwardRef(function AVGrid(props, ref) {
  const {
    items = [],
    columns = [],
    isRowSelectable = false,
    isTypedColumns = false,
    isCellEditable = false,
    onDataInItemsChangedFunc = UtilFunctions.noop,
    onRowClickFunc = UtilFunctions.noop,
    onRowContextMenuFunc = UtilFunctions.noop,
    $objectDocument = null,
    isColumnsReorderable = false,
    onColumnsReorderFunc = UtilFunctions.noop,
  } = props;

  const [clonedItems, setClonedItems] = useState(() => UtilFunctions.deepCloneArrayWithInnerRef(items));
  const [clonedColumns, setClonedColumns] = useState(() => UtilFunctions.deepCloneArrayWithInnerRef(columns.filter(c => !c.isHiddenInGrid)));
  const [sortingType, setSortingType] = useState('ascend');
  const [, forceUpdate] = useReducer(count => count + 1, 0);

  const [designDragStarted, setDesignDragStarted] = useState(false);
  const [designDragElementIndex, setDesignDragElementIndex] = useState(null);
  const [designDragElement, setDesignDragElement] = useState(null);
  const [designDropSide, setDesignDropSide] = useState('none'); // enum: ['top', 'bottom', 'left', 'right', 'none']

  const [isUnderRowPanelRendered, setIsUnderRowPanelRendered] = useState(false);
  const [underRowPanelIndex, setUnderRowPanelIndex] = useState(null);
  const [underRowPanelContainerHeight, setUnderRowPanelContainerHeight] = useState(0);
  const underRowPanelRenderFuncRef = useRef(UtilFunctions.noop);
  const underRowPanelContainerRef = useRef(null);

  const clonedItemsRef = useRef(clonedItems);
  const clonedColumnsRef = useRef(clonedColumns);
  const sortingTypeRef = useRef(sortingType);
  const designDragElementRef = useRef(designDragElement);
  const designDragElementIndexRef = useRef(designDragElementIndex);
  const designDropSideRef = useRef(designDropSide);
  clonedItemsRef.current = clonedItems;
  clonedColumnsRef.current = clonedColumns;
  sortingTypeRef.current = sortingType;
  designDragElementRef.current = designDragElement;
  designDragElementIndexRef.current = designDragElementIndex;
  designDropSideRef.current = designDropSide;

  const gridApiRef = useRef({ props, state: {} });
  gridApiRef.current.props = props;
  gridApiRef.current.state = {
    _items: clonedItems,
    isUnderRowPanelRendered,
    underRowPanelIndex,
  };

  const findFieldOverlay = (e) => {
    return e.target.closest(".grid-column");
  }

  const removeDragBorder = (e) => {
    const fieldOverlay = findFieldOverlay(e);
    fieldOverlay.classList.remove('border-left-4');
    fieldOverlay.classList.remove('border-right-4');
  }

  const sortInGrid = useCallback(() => {
    clonedColumnsRef.current.forEach(column => {
      const sortAscend = UtilFunctions.R.sortWith([UtilFunctions.R.ascend(UtilFunctions.R.prop(column.name))]);
      const sortDescend = UtilFunctions.R.sortWith([UtilFunctions.R.descend(UtilFunctions.R.prop(column.name))]);
      if (column.sortInGrid === 'ascend') {
        let nextItems;
        if (column.dataType === 'number') {
          nextItems = clonedItemsRef.current.sort((a, b) => a[column.name] - b[column.name])
        } else if (column.dataType === 'boolean') {
          nextItems = clonedItemsRef.current.sort((a, b) => !b[column.name] - !a[column.name])
        } else if (column.variant === 'date' || column.variant === 'vk-date-input') {
          nextItems = clonedItemsRef.current.sort((a, b) => new Date(a[column.name]) - new Date(b[column.name]))

        } else {
          nextItems = sortAscend(clonedItemsRef.current)
        }
        clonedItemsRef.current = nextItems;
        sortingTypeRef.current = 'descend';
        setSortingType('descend');
      }
      if (column.sortInGrid === 'descend') {
        let nextItems;
        if (column.dataType === 'number') {
          nextItems = clonedItemsRef.current.sort((a, b) => b[column.name] - a[column.name])
        } else if (column.dataType === 'boolean') {
          nextItems = clonedItemsRef.current.sort((a, b) => !a[column.name] - !b[column.name])
        } else if (column.variant === 'date' || column.variant === 'vk-date-input') {
          nextItems = clonedItemsRef.current.sort((a, b) => new Date(b[column.name]) - new Date(a[column.name]))

        } else {
          nextItems = sortDescend(clonedItemsRef.current)
        }
        clonedItemsRef.current = nextItems;
        sortingTypeRef.current = 'ascend';
        setSortingType('ascend');
      }
    })
  }, []);

  const realignGridHeaderCells = useCallback(() => {
    clonedColumnsRef.current.forEach(colItem => {
      const headerCellMaxHeight = clonedColumnsRef.current.reduce((acc, c) => {
        if (UtilFunctions.isEmpty(c.items) || c.dataType === 'array') {
          const headerCellElem = c.headerCellDomElement;
          const headerCellElemHeight = headerCellElem.getBoundingClientRect().height;
          if (headerCellElemHeight > acc) {
            return headerCellElemHeight
          } else {
            return acc
          };
        };
        if (UtilFunctions.notEmpty(c.items) && c.dataType !== 'array') {
          const headerCellElemHeightLevel1 = c.headerCellDomElement.getBoundingClientRect().height;
          const headerCellElemHeightLevel2 = c.items.reduce((innerAcc, innerCell) => {
            const innerCellHeight = innerCell.headerCellDomElement.getBoundingClientRect().height;
            if (innerCellHeight > innerAcc) {
              return innerCellHeight
            } else {
              return innerAcc
            }
          }, 0);

          const headerCellElemHeightSummarized = headerCellElemHeightLevel1 + headerCellElemHeightLevel2;
          if (headerCellElemHeightSummarized > acc) {
            return headerCellElemHeightSummarized
          } else {
            return acc
          }
        }
      }, 0);

      if (UtilFunctions.isEmpty(colItem.items) || colItem.dataType === 'array') {
        if (headerCellMaxHeight > colItem.headerCellDomElement.getBoundingClientRect().height) {
          colItem.style = { minHeight: headerCellMaxHeight + 'px' }
        }
      }
      if (UtilFunctions.notEmpty(colItem.items) && colItem.dataType !== 'array') {
        const headerCellMaxHeightOfInnerCellsWithinAllCols = clonedColumnsRef.current.filter(
          c => UtilFunctions.notEmpty(c.items) && c.dataType !== 'array'
        ).reduce((acc, c) => {
          const maxHeightInInner = c.items.reduce((innerAcc, i) => {
            const height = i.headerCellDomElement.getBoundingClientRect().height;
            if (height > innerAcc) {
              return height
            } else {
              return innerAcc
            }
          }, 0);
          if (maxHeightInInner > acc) {
            return maxHeightInInner
          } else {
            return acc
          }
        }, 0);

        colItem.items.forEach(innerColItem => {
          if (headerCellMaxHeightOfInnerCellsWithinAllCols > innerColItem.headerCellDomElement.getBoundingClientRect().height) {
            innerColItem.style = { minHeight: headerCellMaxHeightOfInnerCellsWithinAllCols + 'px' }
          }
        })

        if ((headerCellMaxHeight - headerCellMaxHeightOfInnerCellsWithinAllCols) > colItem.headerCellDomElement.getBoundingClientRect().height) {
          // за вычетом самого высокого элемента из всех вложенных элементов всех колонок с вложенными элементами
          colItem.style = { minHeight: (headerCellMaxHeight - headerCellMaxHeightOfInnerCellsWithinAllCols) + 'px' };
        }
      }
    })
  }, []);

  const realignGridRows = useCallback(() => {
    clonedItemsRef.current.forEach(i => {
      const maxCellHeightOfItem = clonedColumnsRef.current.reduce((acc, c) => {
        if (UtilFunctions.notEmpty(c.items) && c.dataType !== 'array') {
          const maxHeightOfInnerCells = c.items.reduce((innerAcc, innerCol) => {
            const cellElem = i[c.name][innerCol.name + '_cellDomElement'];
            const cellElemHeight = cellElem.getBoundingClientRect().height;
            if (cellElemHeight > innerAcc) {
              return cellElemHeight
            }
            return innerAcc;
          }, 0);
          if (maxHeightOfInnerCells > acc) {
            return maxHeightOfInnerCells
          } else {
            return acc
          }
        } else {
          const cellElem = i[c.name + '_cellDomElement'];
          const cellElemHeight = cellElem.getBoundingClientRect().height;

          if (cellElemHeight > acc) {
            return cellElemHeight
          }
          return acc;
        }
      }, 0);
      clonedColumnsRef.current.forEach(c => {
        if (UtilFunctions.notEmpty(c.items) && c.dataType !== 'array') {
          c.items.forEach(innerCol => {
            i[c.name][innerCol.name + '_cellDomElement' + '_style'] = { minHeight: maxCellHeightOfItem + 'px' };
          })
        } else {
          i[c.name + '_cellDomElement' + '_style'] = { minHeight: maxCellHeightOfItem + 'px' };
        }
      });
    });
  }, []);

  const realign = useCallback(() => {
    realignGridHeaderCells();
    realignGridRows();
    forceUpdate();
  }, [realignGridHeaderCells, realignGridRows]);

  const prevItemsRef = useRef(items);
  const prevColumnsRef = useRef(columns);

  useEffect(() => {
    const itemsChanged = prevItemsRef.current !== items;
    const columnsChanged = prevColumnsRef.current !== columns;
    prevItemsRef.current = items;
    prevColumnsRef.current = columns;

    if (itemsChanged && columnsChanged) {
      setClonedColumns(UtilFunctions.deepCloneArrayWithInnerRef(columns).filter(c => !c.isHiddenInGrid));
      setClonedItems(UtilFunctions.deepCloneArrayWithInnerRef(items));
    } else if (itemsChanged) {
      setClonedItems(UtilFunctions.deepCloneArrayWithInnerRef(items));
    } else if (columnsChanged) {
      setClonedColumns(UtilFunctions.deepCloneArrayWithInnerRef(columns).filter(c => !c.isHiddenInGrid));
    }
  }, [items, columns]);

  useLayoutEffect(() => {
    realignGridHeaderCells();
    realignGridRows();
    sortInGrid();
    forceUpdate();
  }, [clonedItems, clonedColumns, realignGridHeaderCells, realignGridRows, sortInGrid]);

  useEffect(() => {
    const F7EventListener = e => {
      if (e.key === 'F7') {
        e.preventDefault();
        realignGridHeaderCells();
        realignGridRows();
        forceUpdate();
      }
    }
    window.document.addEventListener('keydown', F7EventListener);
    return () => window.document.removeEventListener('keydown', F7EventListener);
  }, [realignGridHeaderCells, realignGridRows]);

  useLayoutEffect(() => {
    if (isUnderRowPanelRendered && underRowPanelContainerRef.current) {
      setUnderRowPanelContainerHeight(underRowPanelContainerRef.current.getBoundingClientRect().height);
    }
  }, [isUnderRowPanelRendered, underRowPanelIndex]);

  const renderUnderRowPanel = useCallback((rowIndex, underRowPanelRenderFunc) => {
    underRowPanelRenderFuncRef.current = underRowPanelRenderFunc;
    setIsUnderRowPanelRendered(true);
    setUnderRowPanelIndex(rowIndex);
  }, []);

  const closeUnderRowPanel = useCallback(() => {
    setIsUnderRowPanelRendered(false);
    setUnderRowPanelContainerHeight(0);
  }, []);

  useImperativeHandle(ref, () => ({
    realign,
    renderUnderRowPanel,
    closeUnderRowPanel,
    get state() {
      return gridApiRef.current.state;
    },
    get props() {
      return gridApiRef.current.props;
    }
  }), [realign, renderUnderRowPanel, closeUnderRowPanel]);

  const onCellClick = (rowItem, rowIndex) => {
    onRowClickFunc(rowItem._originalItemRef, rowIndex);
  }

  const onCellContextMenu = (rowItem, cellName, e) => {
    onRowContextMenuFunc(rowItem._originalItemRef, cellName, e)
  }

  const renderCellContent = (item, column, innerCol, rowIdx) => {
    if (column.renderCellButton) {
      return column.renderCellButton(item._originalItemRef)
    }
    let fieldValue = item[column.name];
    if (innerCol && item[column.name]) {
      fieldValue = item[column.name][innerCol.name];
    }

    if (column.formatOutputInGrid) {
      return column.formatOutputInGrid(fieldValue)
    }
    if (innerCol && innerCol.formatOutputInGrid) {
      return innerCol.formatOutputInGrid(fieldValue)
    }

    if (isTypedColumns && isCellEditable) {
      return (
        <AVField
          value={fieldValue}
          fieldItem={column}
          isLabelHidden
          onChangeFunc={value => { // TODO редактирование в гриде с вложенными колонками
            item[column.name] = value;
            item._originalItemRef[column.name] = value
            onDataInItemsChangedFunc(items, item._originalItemRef, column._originalItemRef);
          }}
          $objectDocument={$objectDocument}
          rowIdxInGrid={rowIdx}
        ></AVField>
      )
    }
    if (column.dataType === 'boolean') {
      return (
        <AVField
          value={fieldValue}
          fieldItem={column}
          readOnly
          isLabelHidden
        ></AVField>
      )
    }
    if (column.variant === 'date') {
      return fieldValue && new Date(fieldValue).toLocaleDateString();
    }
    if (Array.isArray(fieldValue)) {
      return 'Табличное';
    }
    if (typeof fieldValue === 'object') {
      if (item[column.name].name) {
        return `${item[column.name].name} (Объектное)`
      }
      return 'Объектное';
    }
    return fieldValue;
  }

  const renderCells = (c, colIdx, innerCol) => {
    return clonedItems.map((i, idx) => (
      <div key={i.id || idx} style={{
        marginBottom: isUnderRowPanelRendered && underRowPanelIndex === idx ? (underRowPanelContainerHeight + 'px') : 0
      }}>
        <CellComponent
          $grid={gridApiRef.current}
          rowItem={i}
          column={c}
          innerColumn={innerCol}
          onClick={() => onCellClick(i, idx)}
          onContextMenu={e => onCellContextMenu(i, c.name, e)}
          style={innerCol ? (i[c.name] && i[c.name][innerCol.name + '_cellDomElement' + '_style']) : i[c.name + '_cellDomElement' + '_style']}
          ref={cellVirtualDomComponent => {
            if (innerCol) {
              if (!i[c.name]) {
                i[c.name] = {}
              }
              i[c.name][innerCol.name + '_cellVirtualDomComponent'] = cellVirtualDomComponent;
            } else {
              i[c.name + '_cellVirtualDomComponent'] = cellVirtualDomComponent;
            }
          }}
          refOnRootDiv={cellDomElement => {
            if (innerCol) {
              if (!i[c.name]) {
                i[c.name] = {}
              }
              i[c.name][innerCol.name + '_cellDomElement'] = cellDomElement;
            } else {
              i[c.name + '_cellDomElement'] = cellDomElement;
            }
          }}
        >{renderCellContent(i, c, innerCol, idx)}</CellComponent>
        {(isUnderRowPanelRendered && underRowPanelIndex === idx && colIdx === 0) && (
          <div
            ref={el => underRowPanelContainerRef.current = el}
            className="pos-abs width-100prc border-bottom-1"
          >
            {underRowPanelRenderFuncRef.current()}
          </div>
        )}
      </div>
    ))
  }

  const renderSubHeaderWithCells = (c, colIdx) => {
    return (
      <div className="row">
        {c.items.map((innerCol) => (
          <div key={innerCol.name} className="flex-1">
            <GridHeaderCell
              className="pad-8 text-center"
              style={innerCol.style}
              ref={headerDomElement => innerCol.headerCellDomElement = headerDomElement}
            >{innerCol.label || innerCol.name}</GridHeaderCell>
            {renderCells(c, colIdx, innerCol)}
          </div>
        ))}
      </div>
    )
  }

  const renderHeaderCellContent = (column) => {
    if (column.renderHeaderCellButton) {
      return column.renderHeaderCellButton()
    }
    let sortingIcon;
    return (
      <div className="row align-center justify-center"
        onMouseEnter={() => sortingIcon.removeAttribute('hidden')}
        onMouseLeave={() => sortingIcon.setAttribute('hidden', '')}
        onClick={() => {
          const sortAscend = UtilFunctions.R.sortWith([UtilFunctions.R.ascend(UtilFunctions.R.prop(column.name))]);
          const sortDescend = UtilFunctions.R.sortWith([UtilFunctions.R.descend(UtilFunctions.R.prop(column.name))]);
          if (sortingTypeRef.current === 'ascend') {
            let nextItems;
            if (column.dataType === 'number') {
              nextItems = clonedItemsRef.current.sort((a, b) => a[column.name] - b[column.name])
            } else if (column.dataType === 'boolean') {
              nextItems = clonedItemsRef.current.sort((a, b) => !b[column.name] - !a[column.name])
            } else if (column.variant === 'date' || column.variant === 'vk-date-input') {
              nextItems = clonedItemsRef.current.sort((a, b) => new Date(a[column.name]) - new Date(b[column.name]))

            } else {
              nextItems = sortAscend(clonedItemsRef.current)
            }
            clonedItemsRef.current = nextItems;
            setClonedItems(nextItems);
            setSortingType('descend');
          } else {
            let nextItems;
            if (column.dataType === 'number') {
              nextItems = clonedItemsRef.current.sort((a, b) => b[column.name] - a[column.name])
            } else if (column.dataType === 'boolean') {
              nextItems = clonedItemsRef.current.sort((a, b) => !a[column.name] - !b[column.name])
            } else if (column.variant === 'date' || column.variant === 'vk-date-input') {
              nextItems = clonedItemsRef.current.sort((a, b) => new Date(b[column.name]) - new Date(a[column.name]))
            } else {
              nextItems = sortDescend(clonedItemsRef.current)
            }
            clonedItemsRef.current = nextItems;
            setClonedItems(nextItems);
            setSortingType('ascend');
          }
        }}
      >
        {column.label || column.name}
        <div hidden className="pad-0-2" ref={el => sortingIcon = el}><AVIcon name="arrowSquareDown"></AVIcon></div>
      </div>
    )
  }

  return (
    <div className="_av-grid-root flex-1 row bg-white">
      {clonedColumns.map((c, colIdx) => (
        <div style={c.gridColumnWidth ? { flexGrow: 0, flexBasis: c.gridColumnWidth } : {}} className={`grid-column col ${c.widthMode ? c.widthMode : 'flex-1'}`} key={c.name + clonedColumns.map(cl => cl.name).toString()}>
          <GridHeaderCell
            className="row space-around pad-8"
            style={c.style}
            ref={headerDomElement => c.headerCellDomElement = headerDomElement}
            draggable={isColumnsReorderable}
            onDragStart={() => {
              setDesignDragStarted(true);
              setDesignDragElement(columns.filter(col => !col.isHiddenInGrid)[colIdx]);
              setDesignDragElementIndex(colIdx);
            }}
            onDragOver={
              (e) => {
                e.preventDefault();
                const fieldOverlay = findFieldOverlay(e);
                const elemRect = fieldOverlay.getBoundingClientRect();

                if (elemRect.left + elemRect.width / 10 > e.pageX) {
                  fieldOverlay.classList.add('border-left-4');
                  setDesignDropSide('left');
                } else {
                  fieldOverlay.classList.remove('border-left-4');

                  if (elemRect.right - elemRect.width / 10 <= e.pageX) {
                    fieldOverlay.classList.add('border-right-4');
                    setDesignDropSide('right');
                  } else {
                    fieldOverlay.classList.remove('border-right-4');
                  }
                }
              }
            }
            onDragLeave={
              (e) => {
                removeDragBorder(e);
              }
            }
            onDrop={
              (e) => {
                if (designDragElementRef.current === c) {
                  removeDragBorder(e);
                  setDesignDragStarted(false);
                  return;
                }
                let insertIndex = colIdx;
                let cutIndex = designDragElementIndexRef.current;

                if (designDropSideRef.current === 'right') {
                  insertIndex = insertIndex + 1
                }
                let nextColumns = UtilFunctions.deepClone(columns.filter(col => !col.isHiddenInGrid));
                nextColumns.splice(insertIndex, 0, designDragElementRef.current);
                if (colIdx < designDragElementIndexRef.current) {
                  cutIndex = cutIndex + 1;
                }
                nextColumns.splice(cutIndex, 1);
                onColumnsReorderFunc(nextColumns.concat(UtilFunctions.deepClone(columns.filter(col => col.isHiddenInGrid))));
                removeDragBorder(e);
                setDesignDragStarted(false);
                setDesignDragElement(null);
                setDesignDragElementIndex(null);
              }
            }
            onDragEnd={() => setDesignDragStarted(false)}
          >{renderHeaderCellContent(c)}</GridHeaderCell>
          {(UtilFunctions.notEmpty(c.items) && c.dataType !== 'array') && renderSubHeaderWithCells(c, colIdx)}
          {(UtilFunctions.isEmpty(c.items) || c.dataType === 'array') && renderCells(c, colIdx)}
        </div>
      ))}
    </div>
  )
})
