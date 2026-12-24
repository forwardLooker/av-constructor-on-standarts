import React from 'react';

import { AVItem } from './0-AVItem.js';
import { AVClass } from './3-AVClass.jsx';


import {AVLabel} from "../V/AVLabel.jsx";
import {AVButton} from "../V/AVButton.jsx";
import { AVGrid } from "../V/AVGrid.jsx";
import { AVIcon } from "../V/icons/AVIcon.jsx";

import { AVObjectDocument } from './4-AVObjectDocument.jsx';

import formatNumber from 'number-format.js';

import {
  DateInput as VKDateInput,
  DateRangeInput as VKDateRangeInput,
  Input as VKInput,
  Textarea as VKTextarea,
  Select as VKSelect,
  Checkbox as VKCheckbox,
  Button as VKButton,
  ToolButton as VKToolButton,
  CellButton as VKCellButton,
  IconButton as VKIconButton,
  SubnavigationButton as VKSubnavigationButton,
} from '@vkontakte/vkui';

import * as vkui from '@vkontakte/vkui';

import { Icon20Add, Icon24Add, Icon16Delete } from '@vkontakte/icons';

import * as vkicons from '@vkontakte/icons';

const validator = require('email-validator');

const AVField = React.forwardRef((props, ref) => (
  <AVFieldWrapper {...props} forwardedRef={ref}></AVFieldWrapper>
))
export { AVField };
  
class AVFieldWrapper extends React.PureComponent { // Для отладки в Dev Tools, тест производительности разницы не заметил
  AVFieldWithDisplayName = class extends AVFieldOriginal { }
  render() {
    this.AVFieldWithDisplayName.displayName = ('AVField' + '(' + (this.props.fieldItem.label || this.props.fieldItem.viewItemType) + ')');
    return (
      <this.AVFieldWithDisplayName ref={this.props.forwardedRef} {...this.props}></this.AVFieldWithDisplayName>
    )
  }
}

class AVFieldOriginal extends AVItem {
  static styles = {
    input: this.styled.input`
      position: relative;
      display: inline-block;
      padding: 5px 10px;
      color: #0a0a0b;
      line-height: 20px;
      background-color: #fff;
      transition: all .2s;
      border: 1px solid black;
      border-radius: 6px;
      vertical-align: middle;
      
      &.input-number {
        text-align: end;
      }
      &.checkbox {
        height: 20px
      }
    `,
    textarea: this.styled.textarea`
      position: relative;
      display: inline-block;
      padding: 5px 10px;
      color: #0a0a0b;
      line-height: 20px;
      background-color: #fff;
      transition: all .2s;
      border: 1px solid black;
      border-radius: 6px;
      vertical-align: middle;
    `,
    select: this.styled.select`
      position: relative;
      display: inline-block;
      color: #0a0a0b;
      line-height: 20px;
      background-color: #fff;
      transition: all .2s;
      border: 1px solid black;
      border-radius: 6px;
      vertical-align: middle;
      
      height: 32px;
      padding: 5px 8px;
    `,
    rangeInput: this.styled.input`
      position: relative;
      display: inline-block;
      color: #0a0a0b;
      padding: 8px 0 12px;
      font-size: 20px;
      font-weight: 600;
      line-height: 20px;
      background-color: #fff;
      transition: all .2s;
      border: none;
      border-radius: 6px;
      outline: none;
      vertical-align: middle;
    `,
    gazprombankInput: this.styled.input`
      position: relative;
      font-size: 16px;
      font-weight: 400;
      color: #0a0a0b;
      line-height: 20px;
      background-color: #fff;
      transition: all .2s;
      border: none;
      border-radius: 6px;
      outline: none;
      vertical-align: middle;
    `,
    gazprombankRadioInput: this.styled.div`
      &::after {
        content: "";
        position: absolute;
        width: 8px;
        height: 8px;
        opacity: 1;
        border-radius: 50%;
        background: white;
      }
    `,
    gazprombankCheckbox: this.styled.div`
      min-width: 20px;
      width: 20px;
      height: 20px;
      margin-right: 8px;
      color: #2b61ec;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 4px;
      border: 1px solid ${props => props.isInvalidState ? '#db2c24' : '#2b61ec'};
      background-color: ${props => (!props.value ? '#fff' : '#2b61ec')};
      cursor: pointer;
      transition: background-color 0.2s ease-in-out 0s, border-color 0.2s ease-in-out 0s, border-width 0.2s ease-in-out 0s;

      &:hover {
        border: 2px solid;
      }

    `,
    gazprombankCheckboxSwitch: this.styled.span`
      display: block;
      top: 1px;
      margin-right: 8px;
      flex-shrink: 0;
      width: 36px;
      height: 20px;
      border-radius: 96px;
      padding: 4px;;
      box-sizing: border-box;
      cursor: pointer;
      background-color: #a5a5a5;
      transition: background-color 0.2s ease-in-out 0s;
      position: relative;
      &:hover {
        background-color: #8b8b8b;
      }
      &::after {
        position: absolute;
        content: "";
        height: 12px;
        width: 12px;
        left: 0px;
        border-radius: 50%;
        background-color: #fff;;
        transition: transform 0.2s ease 0s;
        transform: translateX(4px);
      }
      &.checked-value {
        background-color:#2b61ec;
      }
      &.checked-value:hover {
        background-color:#194fda;
      }
      &.checked-value::after {
        transform: translateX(20px);;
      }
    `,
  }
  static defaultProps = {
    fieldItem: null,
    containerItem: null,
    value: null,
    readOnly: false,
    isLabelHidden: false,
    labelPosition: 'left' , // enum: ['left', 'top']
    onChangeFunc: this.noop,
    onBlurFunc: this.noop,

    style: null,
    $objectDocument: null,
    inspectedObject: null,

    rowIdxInGrid: null,
    
    onButtonClickFunc: this.noop,
    onLabelClickFunc: this.noop,
  }
  
  state = {
    _value: ((this.props.value === null || this.props.value === undefined) && this.props.fieldItem?.defaultValue) || this.props.value,
    isFocusedState: false, // для Газпромбанк инпутов
    isInvalidState: false,
    isInputRendered: !this.props.fieldItem.variant?.startsWith('Gazprombank') || !!(((this.props.value === null || this.props.value === undefined) && this.props.fieldItem?.defaultValue) || this.props.value) || this.props.value === 0,
    isRequiredMessageRendered: false,
    
    isInvalidMessageRendered: false,
    invalidMessage: '',
    
    sourceClassObjectDocuments: {}, // for linking Class data in designer
  }
  
  _computedValueNotified;
  
  _labelFontSizeClassName = 'font-size-16px'; //for variant Gazprombank-string
  
  _sliderFreeSpaceRef;
  _sliderFillSpaceWidth = 0;

  gazInputRef;
  optionsListRef; // для Газпромбанк селекта
  gazSelectScrollableAreaRef;
  gazSelectItemsRefsObj = {};
  
  searchInClassObjectDocuments = [];
  searchInClassObjectDocumentsFiltered = [];

  constructor(props) {
    super(props);
    
    if (this.props.fieldItem.viewItemType === 'space div') {
      // on constructor withoutRegistration
      const activateConstructor = (item) => {
        item.actionListeners?.forEach(({ actionName, actionHandlerFunction }) => {
          if (actionName === 'constructor') {
            let f = new Function('item', '$objectDocument', 'React', actionHandlerFunction);
            f = f.bind(this);
            try {
              f(item, this.props.$objectDocument, React);
            } catch (error) {
              console.log('AVField constructor() actionHandlerFunction', error)
            }
          }
        })
        item.items?.forEach(i => {
          try {
            activateConstructor(i);
          } catch (err) {
            console.error(err);
          }
        })
      }
      activateConstructor(this.props.fieldItem);

    }

  }
  
  _eventListenerGazSelect = e => {
    if (!e.target.closest('._av-field-root')) {
      if (this.props.fieldItem.variant === 'Gazprombank-string-select' || this.props.fieldItem.variant === 'Gazprombank-string') {
        if (!this.state._value) {
          this._labelFontSizeClassName = 'font-size-16px';
          this.setState({ isInputRendered: false });
        }
        this.optionsListRef.setAttribute('hidden', '');
        this.setState({ isFocusedState: false });
        window.document.removeEventListener('click', this._eventListenerGazSelect);
      }
    }
  };
  
  _eventListenerF7RecalcStyleCustomProperties = e => {
    if (e.key === 'F7') {
      e.preventDefault();
      const clientRect = this.props.fieldItem.domElement.getBoundingClientRect();
      this.props.fieldItem.domElement.style.setProperty('--viewItem-root-left', clientRect.left + 'px');
      this.props.fieldItem.domElement.style.setProperty('--viewItem-root-top', clientRect.top + 'px');
    }
  }; //потом на анмаунт сделать

  //render
  
  async componentDidMount() {
    if ((this.props.value === null || this.props.value === undefined) && this.props.fieldItem?.defaultValue) {
      this.props.onChangeFunc(this.props.fieldItem?.defaultValue)
    }
    if (this._sliderFreeSpaceRef) {
      this.calcSliderFillSpaceWidth();
      this.forceUpdate();
    }

    if (this.props.fieldItem.domElement) {
      const clientRect = this.props.fieldItem.domElement.getBoundingClientRect();
      this.props.fieldItem.domElement.style.setProperty('--viewItem-root-left', clientRect.left+'px');
      this.props.fieldItem.domElement.style.setProperty('--viewItem-root-top', clientRect.top + 'px');
      
      window.document.addEventListener('keydown', this._eventListenerF7RecalcStyleCustomProperties);

    }
    
    // для ресайза при переключениях на весь экран
    window.document.addEventListener('keydown', e => {
      if (e.key === 'F7') {
        e.preventDefault();
        if (this._sliderFreeSpaceRef) {
          this.calcSliderFillSpaceWidth();
          this.forceUpdate();
        }
      }
    });
    
    if (this.props.fieldItem.viewItemType === 'space div') {
      if (this.props.fieldItem.actionListeners) {
        this.props.fieldItem.actionListeners.forEach(listenerObj => {
          this.props.$objectDocument.registerActionHandler(listenerObj, this.props.fieldItem, this);
        })
      }
      const registerActionHandler = (items = []) => {
        items.forEach(i => {
          if (i.actionListeners) {
            i.actionListeners.forEach(listenerObj => {
              this.props.$objectDocument.registerActionHandler(listenerObj, i, this);
            })
          }
          registerActionHandler(i.items)
        })
      }
      registerActionHandler(this.props.fieldItem.items);
      
      //on componentDidMount withoutRegistration
      const activateComponentDidMount = (item) => {
        item.actionListeners?.forEach(({ actionName, actionHandlerFunction }) => {
          if (actionName === 'componentDidMount') {
            let f = new Function('item', '$objectDocument', actionHandlerFunction);
            f = f.bind(this);
            try {
              f(item, this.props.$objectDocument);
            } catch (error) {
              console.log('AVField componentDidMount() actionHandlerFunction', error)
            }
          }
        })
        item.items?.forEach(i => {
          activateComponentDidMount(i);
        })
      }
      activateComponentDidMount(this.props.fieldItem);
      
      // load sourceClassObjectDocuments
      const loadObjectDocumentsForMapping = async (items = []) => {
        items.forEach(async i => {
          if (i.map?.isMapMode && i.map?.sourceClassName) {
            if (!this.state.sourceClassObjectDocuments[`${i.map.sourceClassName} - ${i.map.transformationFunction}`]) {
              let domainId;
              if (i.map.sourceDomainName) {
                const domainItem = this.Host.getDomainByName(i.map.sourceDomainName);
                domainId = domainItem.id
              } else {
                domainId = this.props.$objectDocument.props.classItem.metadata.domainId;
              }
              const classItem = this.Host.getClassByName(i.map.sourceClassName, domainId);
              let objDocArr = await classItem.getObjectDocuments();
              if (i.map.transformationFunction) {
                const transformation = new Function('objDocArr', i.map.transformationFunction);
                objDocArr = transformation(objDocArr);
              }
              this.state.sourceClassObjectDocuments[`${i.map.sourceClassName} - ${i.map.transformationFunction}`] = objDocArr;
              if (i.map.onLoadFunction) {
                let onLoadFunc = new Function('objDocArr', 'item', '$objectDocument', i.map.onLoadFunction);
                onLoadFunc = onLoadFunc.bind(this);
                onLoadFunc(objDocArr, i, this.props.$objectDocument);
              }
              // Должно быть вырезано при сохранение дизайна, а использоваться в actionListeners
              i._reFetchMapData = async () => {
                let objDocArr = await classItem.getObjectDocuments();
                if (i.map.transformationFunction) {
                  const transformation = new Function('objDocArr', i.map.transformationFunction);
                  objDocArr = transformation(objDocArr);
                }
                this.state.sourceClassObjectDocuments[`${i.map.sourceClassName} - ${i.map.transformationFunction}`] = objDocArr;
              }

            } 
          }
          loadObjectDocumentsForMapping(i.items)

          // if (i.map?.isMapMode && i.map?.sourceClassPath) {
          //   const classItem = this.Host.getClassByPath(i.map.sourceClassPath);
          //   const objDocsArr = await classItem.getObjectDocuments();
          //   this.state.sourceClassObjectDocuments[i.map.sourceClassPath] = objDocsArr;
          // }
          // loadObjectDocumentsForMapping(i.items)
        })
      }
      await loadObjectDocumentsForMapping(this.props.fieldItem.items);
      this.forceUpdate();
    }

    if (this.props.fieldItem.variant === 'Gazprombank-tel') {
      this.setState({ _value: this.state._value || '+7 (___) ___-__-__', isInputRendered: true });
    }
    
    if (this.props.fieldItem.variant?.startsWith('Gazprombank') && this.state._value && this._labelFontSizeClassName !== 'font-size-14px') {
      this._labelFontSizeClassName = 'font-size-14px';
      this.forceUpdate();
    }
    
    if (this.props.fieldItem.viewItemType === 'gazprombank change credit parameters') {
      const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting && entry.boundingClientRect.top < 0) {
            // Element has scrolled out of view upwards
            this.props.fieldItem.domElement.classList.add('pos-fixed', 'trl-0', 'pad-15-59-19');
            this.props.fieldItem.domElement.classList.remove('border-radius-12px');
          } else {
            this.props.fieldItem.domElement.classList.remove('pos-fixed', 'trl-0', 'pad-15-59-19');
            this.props.fieldItem.domElement.classList.add('border-radius-12px');
          }
        });
      }, { threshold: [0] }); // Observe when 0% of the element is visible
      observer.observe(this.props.fieldItem.domElement.parentElement);

    }
    
    if (this.props.fieldItem.variant === 'Gazprombank-string-select') {
      Object.values(this.gazSelectItemsRefsObj).forEach(itemDomRef => {
        const observer = new IntersectionObserver(entries => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              if (entry.intersectionRatio === 1) {
                entry.target.style.opacity = 1;
              }
              if (entry.intersectionRatio <= 0.8) {
                entry.target.style.opacity = 0.5;
              }
              if (entry.intersectionRatio <= 0.6) {
                entry.target.style.opacity = 0.25;
              }
            }

          });
        }, { root: this.gazSelectScrollableAreaRef, threshold: [0, 0.2, 0.4, 0.6, 0.8, 1] });
        observer.observe(itemDomRef);
      })

    }

    if (this.props.fieldItem.searchInClassId) {
      const classItem = this.Host.getClassById(this.props.fieldItem.searchInClassId);
      this.searchInClassObjectDocuments = await classItem.getObjectDocuments();
      this.searchInClassObjectDocuments.sort((a, b) => Number(a.order) - Number(b.order));
      this.forceUpdate(() => {
        Object.values(this.gazSelectItemsRefsObj).forEach(itemDomRef => {
          const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
              if (entry.isIntersecting) {
                if (entry.intersectionRatio === 1) {
                  entry.target.style.opacity = 1;
                }
                if (entry.intersectionRatio <= 0.8) {
                  entry.target.style.opacity = 0.5;
                }
                if (entry.intersectionRatio <= 0.6) {
                  entry.target.style.opacity = 0.25;
                }
              }

            });
          }, { root: this.gazSelectScrollableAreaRef, threshold: [0, 0.2, 0.4, 0.6, 0.8, 1] });
          observer.observe(itemDomRef);
        })

      })
    }
    
  }

  componentDidUpdate(prevProps, prevState) {
    if (this.props.value !== prevProps.value || this.props.inspectedObject !== prevProps.inspectedObject) {
      this.setState({ _value: this.props.value, isInputRendered: (this.props.value || this.props.value === 0) ? true : false });
    }
    if (this._sliderFreeSpaceRef && this.state._value !== prevState._value) {
      this.calcSliderFillSpaceWidth();
      this.forceUpdate();
    }
    
    // потому что во время дизайна обновлённая структура не реагирует на Экшены
    if (this.props.fieldItem.viewItemType === 'space div' && this.props.fieldItem.isHotReload) {
      if (this.props.fieldItem.actionListeners) {
        this.props.fieldItem.actionListeners.forEach(listenerObj => {
          this.props.$objectDocument.registerActionHandler(listenerObj);
        })
      }
      const registerActionHandler = (items = []) => {
        items.forEach(i => {
          if (i.actionListeners) {
            i.actionListeners.forEach(listenerObj => {
              this.props.$objectDocument.registerActionHandler(listenerObj, i, this);
            })
          }
          registerActionHandler(i.items)
        })
      }
      registerActionHandler(this.props.fieldItem.items);
      
      delete this.props.fieldItem.isHotReload;
    }


  }
  
  calcSliderFillSpaceWidth = () => {
    const sliderFreeSpaceWidth = this._sliderFreeSpaceRef.getBoundingClientRect().width;
    const currentValueWithoutFormat = this.getPureValueFromFormatted(this.state._value);
    
    this._sliderFillSpaceWidth = (sliderFreeSpaceWidth / (this.props.fieldItem.maxValue - this.props.fieldItem.minValue)) * (Number(currentValueWithoutFormat) - this.props.fieldItem.minValue);
    if (Number(currentValueWithoutFormat) < Number(this.props.fieldItem.minValue)) {
      this._sliderFillSpaceWidth = 0;
    }
    if (Number(currentValueWithoutFormat) > Number(this.props.fieldItem.maxValue)) {
      this._sliderFillSpaceWidth = sliderFreeSpaceWidth;
    }
  }
  
  componentWillUnmount() {
    window.document.removeEventListener('keydown', this._eventListenerF7RecalcStyleCustomProperties);
  }
  
  _renderOneDivInDivItem = (i, idx, objDoc) => {
    if (i.null) {
      return null
    }
    if (i.viewItemType === 'vertical-layout') {
      if (!i.items || i.items?.length === 0) {
        i.items =[{viewItemType: 'space div'}]
      }
      return this.props.$objectDocument._renderVerticalLayout(i);
    }
        
    let vkuiComponentClass = vkui[i.viewItemType] || vkicons[i.viewItemType];
    if (!vkuiComponentClass && i.viewItemType.split('.').length === 2) {
      const componentPathArr = i.viewItemType.split('.');
      const first = vkui[componentPathArr[0]];
      const second = first[componentPathArr[1]];
      vkuiComponentClass = second;
    }
    let propsObj = (i.props && this.R.pipe(
      this.R.map(this.R.props(['propName', 'propValue'])),
      this.R.fromPairs
    )(i.props));
    if (propsObj) {
      Object.keys(propsObj).forEach(key => {
        const pObj = i.props.find(p => {
          return key === p.propName
        });
        if (pObj.type === 'number') {
          propsObj[key] = Number(propsObj[key])
        }
        if (pObj.type === 'boolean') {
          propsObj[key] = propsObj[key] === 'false' ? false : Boolean(propsObj[key])
        }
        if (pObj.type === 'dispatch') {
          const actionName = propsObj[key];
          propsObj[key] = (...args) => {
            this.props.$objectDocument.activateActionHandler({ e: args, actionName, sourceAVFieldComponent: this, sourceObjDoc: objDoc })
          }
        }
        if (pObj.type === 'objDocFromClassByFunction') {
          const lamdaText = propsObj[key];
          const lamdaFunc = new Function('objDoc', lamdaText);
          const computedValue = lamdaFunc(objDoc);
          propsObj[key] = computedValue;
        }
        if (pObj.type === 'functionWithThis') {
          const lamdaText = propsObj[key];
          let lamdaFunc = new Function('objDoc', 'item', lamdaText);
          lamdaFunc = lamdaFunc.bind(this);
          const computedValue = lamdaFunc(objDoc, i);
          propsObj[key] = computedValue;
        }

      })
    }

    if (vkuiComponentClass) {
      // Добавление пропсов как рендер-элементов asPropsRender
      i.items?.forEach(innerItem => {
        if (innerItem.asPropRender?.isAsPropRenderMode && innerItem.asPropRender?.propName) {
          if (!propsObj) {
            propsObj = {};
          }
          propsObj[innerItem.asPropRender.propName] = this._renderOneDivInDivItem(innerItem, 0, objDoc);
        }
      })
      // 
      if (i.viewItemType === 'Input' || i.viewItemType === 'Search') {
        return React.createElement(vkuiComponentClass, {
          key: idx,
          ...this.R.reject(this.R.isEmpty, (i.attributes || {})),
          style: { ...i.style, ...(i.isHovered && i.hoverStyle) },
          ...this.R.omit(['childrenFromProp'], propsObj),
          onMouseEnter: (e) => {
            i.isHovered = true;

            if (i.onActions?.onMouseEnter) {
              this.props.$objectDocument.activateActionHandler({ e, actionName: i.onActions.onMouseEnter, sourceAVFieldComponent: this, sourceItem: i })
            }

            this.forceUpdate();
          },
          onMouseLeave: (e) => {
            i.isHovered = false;

            if (i.onActions?.onMouseLeave) {
              this.props.$objectDocument.activateActionHandler({ e, actionName: i.onActions.onMouseLeave, sourceAVFieldComponent: this, sourceItem: i })
            }

            this.forceUpdate();
          },
          onClick: (e) => {
            if (i.onActions?.onClick) {
              this.props.$objectDocument.activateActionHandler({ e, actionName: i.onActions.onClick, sourceAVFieldComponent: this, sourceItem: i })
            }
          }

        })

      }
      return React.createElement(vkuiComponentClass, {
        key: idx,
        ...this.R.reject(this.R.isEmpty, (i.attributes || {})),
        style: { ...i.style, ...(i.isHovered && i.hoverStyle) },
        ...this.R.omit(['childrenFromProp'], propsObj),
        onMouseEnter: (e) => {
          i.isHovered = true;

          if (i.onActions?.onMouseEnter) {
            this.props.$objectDocument.activateActionHandler({ e, actionName: i.onActions.onMouseEnter, sourceAVFieldComponent: this, sourceItem: i })
          }

          this.forceUpdate();
        },
        onMouseLeave: (e) => {
          i.isHovered = false;

          if (i.onActions?.onMouseLeave) {
            this.props.$objectDocument.activateActionHandler({ e, actionName: i.onActions.onMouseLeave, sourceAVFieldComponent: this, sourceItem: i })
          }

          this.forceUpdate();
        },
        onClick: (e) => {
          if (i.onActions?.onClick) {
            this.props.$objectDocument.activateActionHandler({ e, actionName: i.onActions.onClick, sourceAVFieldComponent: this, sourceObjDoc: objDoc, sourceItem: i })
          }
        }

      }, i.label, propsObj && propsObj['childrenFromProp'],...this._renderDivInDivItems(i.items, objDoc))
    }

    if (i.viewItemType === 'd') {
      return (
        <div key={idx} style={{ ...i.style, ...(i.isHovered && i.hoverStyle) }} {...i.attributes}
          {...this.R.omit(['childrenFromProp'], propsObj)}
          onMouseEnter={(e) => {
            i.isHovered = true;

            if (i.onActions?.onMouseEnter) {
              this.props.$objectDocument.activateActionHandler({ e, actionName: i.onActions.onMouseEnter, sourceAVFieldComponent: this })
            }

            this.forceUpdate();
          }}
          onMouseLeave={(e) => {
            i.isHovered = false;

            if (i.onActions?.onMouseLeave) {
              this.props.$objectDocument.activateActionHandler({ e, actionName: i.onActions.onMouseLeave, sourceAVFieldComponent: this })
            }

            this.forceUpdate();
          }}
          onClick={(e) => {
            console.log('AVField _renderDivInDivItems onClick item', i)
            if (i.onActions?.onClick) {
              this.props.$objectDocument.activateActionHandler({ e, actionName: i.onActions.onClick, sourceAVFieldComponent: this })
            }
          }}
        >
          {i.label}{propsObj && propsObj['childrenFromProp']}{this._renderDivInDivItems(i.items, objDoc)}
        </div>
      )
    }
    if (i.viewItemType === 'b') {
      return (
        <button key={idx} style={{ ...i.style, ...(i.isHovered && i.hoverStyle) }} {...i.attributes}
          onMouseEnter={(e) => {
            i.isHovered = true;

            if (i.onActions?.onMouseEnter) {
              this.props.$objectDocument.activateActionHandler({ e, actionName: i.onActions.onMouseEnter, sourceAVFieldComponent: this })
            }

            this.forceUpdate();
          }}
          onMouseLeave={(e) => {
            i.isHovered = false;

            if (i.onActions?.onMouseLeave) {
              this.props.$objectDocument.activateActionHandler({ e, actionName: i.onActions.onMouseLeave, sourceAVFieldComponent: this })
            }

            this.forceUpdate();
          }}
          onClick={(e) => {
            console.log('AVField _renderDivInDivItems onClick item', i)
            if (i.onActions?.onClick) {
              this.props.$objectDocument.activateActionHandler({ e, actionName: i.onActions.onClick, sourceAVFieldComponent: this })
            }
          }}
        >
          {i.label}{propsObj && propsObj['childrenFromProp']}{this._renderDivInDivItems(i.items, objDoc)}
        </button>
      )
    }
    if (i.viewItemType === 'img') {
      return (
        <img key={idx} style={{ ...i.style, ...(i.isHovered && i.hoverStyle) }} {...i.attributes}
          onMouseEnter={(e) => {
            i.isHovered = true;

            if (i.onActions?.onMouseEnter) {
              this.props.$objectDocument.activateActionHandler({ e, actionName: i.onActions.onMouseEnter, sourceAVFieldComponent: this })
            }

            this.forceUpdate();
          }}
          onMouseLeave={(e) => {
            i.isHovered = false;

            if (i.onActions?.onMouseLeave) {
              this.props.$objectDocument.activateActionHandler({ e, actionName: i.onActions.onMouseLeave, sourceAVFieldComponent: this })
            }

            this.forceUpdate();
          }}
          onClick={(e) => {
            console.log('AVField _renderDivInDivItems onClick item', i)
            if (i.onActions?.onClick) {
              this.props.$objectDocument.activateActionHandler({ e, actionName: i.onActions.onClick, sourceAVFieldComponent: this })
            }
          }}
          src={i.src}>{i.label}</img>
      )
    }
    if (i.viewItemType === 'AVIcon') {
      return (
        <AVIcon key={idx} name={i.name} style={{ ...i.style, ...(i.isHovered && i.hoverStyle) }} {...i.attributes}
          onMouseEnter={(e) => {
            i.isHovered = true;

            if (i.onActions?.onMouseEnter) {
              this.props.$objectDocument.activateActionHandler({ e, actionName: i.onActions.onMouseEnter, sourceAVFieldComponent: this })
            }

            this.forceUpdate();
          }}
          onMouseLeave={(e) => {
            i.isHovered = false;

            if (i.onActions?.onMouseLeave) {
              this.props.$objectDocument.activateActionHandler({ e, actionName: i.onActions.onMouseLeave, sourceAVFieldComponent: this })
            }

            this.forceUpdate();
          }}
          onClick={(e) => {
            console.log('AVField _renderDivInDivItems onClick item', i)
            if (i.onActions?.onClick) {
              this.props.$objectDocument.activateActionHandler({ e, actionName: i.onActions.onClick, sourceAVFieldComponent: this })
            }
          }}
        ></AVIcon>
      )
    };

    if (i.viewItemType === 'AVObjectDocument') {
      return (
        <AVObjectDocument key={idx} objectDocumentPath={i.objectDocumentPath}
        ></AVObjectDocument>
      )
    }
    
    if (i.viewItemType === 'AVClass') {
      return (
        <AVClass key={idx} {...propsObj}
        ></AVClass>
      )
    }

  }

  _renderDivInDivItems = (items = [], objDocFromMap) => {
    return items.map((i, idx) => {
      if (i.asPropRender?.isAsPropRenderMode) {
        return null;
      }
      if (!i.map?.isMapMode) {
        return this._renderOneDivInDivItem(i, idx, objDocFromMap);
      } else {
        let arrayFromSource;
        if (i.map?.sourceClassName) {
          arrayFromSource = this.state.sourceClassObjectDocuments[`${i.map?.sourceClassName} - ${i.map?.transformationFunction}`];
        } else if (i.map?.sourceThisStateName) {
          arrayFromSource = this.state[i.map.sourceThisStateName];
          if (i.map.transformationFunction && arrayFromSource) {
            let transformation = new Function('objDocArr', 'sourceObjDocFromMap', i.map.transformationFunction);
            transformation = transformation.bind(this);
            arrayFromSource = transformation(arrayFromSource, objDocFromMap);
          }
        } else if (i.map?.sourceObjDocPropName) {
          arrayFromSource = objDocFromMap[i.map.sourceObjDocPropName];
          if (i.map.transformationFunction && arrayFromSource) {
            let transformation = new Function('objDocArr', 'sourceObjDocFromMap', i.map.transformationFunction);
            transformation = transformation.bind(this);
            arrayFromSource = transformation(arrayFromSource, objDocFromMap);
          }
        }
        return arrayFromSource?.map((objDoc, oIdx) => {
          return this._renderOneDivInDivItem(i, idx+oIdx, objDoc);
        })
      }
      
    })
  }

  render() {
    if (this.props.fieldItem.viewItemType === 'space div') {
      let flexBasisNumber = this.getPureValueFromFormatted(this.props.fieldItem?.style?.flexBasis);
      flexBasisNumber = (flexBasisNumber && flexBasisNumber < 4) ? 4 : flexBasisNumber;
      const getStyleObj = () => {
        if (this.props.containerItem.viewItemType === 'vertical-layout') {
          return ({ height: flexBasisNumber + 'px' });
        } else {
          return ({ width: flexBasisNumber + 'px' })
        }
      };
      return (
        <div className={`_av-field-viewItem-root flex-1 ${(flexBasisNumber > 16 || !flexBasisNumber) ? 'pad-8' : ''}`}
          style={(flexBasisNumber > 16 || !flexBasisNumber) ? { ...(this.props.fieldItem.viewItemRootStyle || {}), ...(this.props.fieldItem.isHovered && (this.props.fieldItem.viewItemRootHoverStyle || {})) } : getStyleObj()}
          ref={this.props.refOnRootDiv}
          {...this.props.fieldItem.attributes}
          onMouseEnter={(e) => {
            this.props.fieldItem.isHovered = true;

            if (this.props.fieldItem.onActions?.onMouseEnter) {
              this.props.$objectDocument.activateActionHandler({ e, actionName: this.props.fieldItem.onActions.onMouseEnter, sourceAVFieldComponent: this })
            }

            this.forceUpdate();
          }}
          onMouseLeave={(e) => {
            this.props.fieldItem.isHovered = false;

            if (this.props.fieldItem.onActions?.onMouseLeave) {
              this.props.$objectDocument.activateActionHandler({ e, actionName: this.props.fieldItem.onActions.onMouseLeave, sourceAVFieldComponent: this })
            }

            this.forceUpdate();
          }}
          onClick={(e) => {
            if (this.props.fieldItem.onActions?.onClick) {
              this.props.$objectDocument.activateActionHandler({ e, actionName: this.props.fieldItem.onActions.onClick, sourceAVFieldComponent: this })
            }
          }}                        
        >
          {this._renderDivInDivItems(this.props.fieldItem.items)}
          {this.props.children}
        </div>
      )
    }
    if (this.props.fieldItem.viewItemType === 'label') {
      return (
        <div className={`_av-field-viewItem-root flex-1 row ${this.props.fieldItem.withoutPaddingAndMargin ? '' : 'pad-8-0'}`}
               style={this.props.style}
               ref={this.props.refOnRootDiv}
        >
          <AVLabel className="flex-1" justifyMode={this.props.fieldItem.justifyMode || 'start'} color={this.props.fieldItem?.style?.color}
            onClick={(e) => {
              if (this.props.$objectDocument) {
                const classInstance = this.props.$objectDocument.state._objectDocument.Class;
                const moduleDefinition = classInstance.classModuleDefinitions.find(m => m.id === classInstance.id);
                if (moduleDefinition) {
                  const labelClick = moduleDefinition.labelClicks[this.props.fieldItem.label];
                  if (labelClick) {
                    labelClick({ fieldItem: this.props.fieldItem, $objectDocument: this.props.$objectDocument, e })
                  }
                }
                
                this.props.onLabelClickFunc({ label: this.props.fieldItem.label, e });
              }
            }}
          >
            {this.props.fieldItem.label || 'label'}
          </AVLabel>
          {this.props.children}
        </div>
      )
    }
    if (this.props.fieldItem.viewItemType === 'button') {
      return (
        <div className={`_av-field-viewItem-root flex-1 col justify-center align-baseline ${this.props.fieldItem.withoutPaddingAndMargin ? '' : 'pad-8-0'}`}
             style={this.props.style}
             ref={this.props.refOnRootDiv}
        >
          <AVButton
            style={this.props.fieldItem.buttonStyle}
            onClick={(e) => {
              if (this.props.$objectDocument) {
                const classInstance = this.props.$objectDocument.state._objectDocument.Class;
                const moduleDefinition = classInstance.classModuleDefinitions.find(m => m.id === classInstance.id);
                if (moduleDefinition) {
                  const methodOnButton = moduleDefinition.methods[this.props.fieldItem.label];
                  if (methodOnButton) {
                    methodOnButton({ $objectDocument: this.props.$objectDocument, e })
                  }
                }
                
                this.props.onButtonClickFunc({label: this.props.fieldItem.label, e});
              }
            }}
          >{(this.props.fieldItem.iconName && (<AVIcon name={this.props.fieldItem.iconName}></AVIcon>)) || this.props.fieldItem.label || 'button'}</AVButton>
          {this.props.children}
        </div>
      )
    }
    if (this.props.fieldItem.viewItemType === 'vk-button') {
      return (
        <div className={`_av-field-viewItem-root flex-1 col justify-center align-baseline ${this.props.fieldItem.withoutPaddingAndMargin ? '' : 'pad-8-0'}`}
          style={this.props.style}
          ref={this.props.refOnRootDiv}
        >
          <VKButton
            style={this.props.fieldItem.buttonStyle}
            onClick={(e) => {
              if (this.props.$objectDocument) {
                const classInstance = this.props.$objectDocument.state._objectDocument.Class;
                const moduleDefinition = classInstance.classModuleDefinitions.find(m => m.id === classInstance.id);
                if (moduleDefinition) {
                  const methodOnButton = moduleDefinition.methods[this.props.fieldItem.label];
                  if (methodOnButton) {
                    methodOnButton({ $objectDocument: this.props.$objectDocument, e })
                  }
                }

                this.props.onButtonClickFunc({ label: this.props.fieldItem.label, e });
              }
            }}
          >{(this.props.fieldItem.iconName && (<AVIcon name={this.props.fieldItem.iconName}></AVIcon>)) || this.props.fieldItem.label || 'button'}</VKButton>
          {this.props.children}
        </div>
      )
    }
    
    if (this.props.fieldItem.viewItemType === 'vk-tool-button') {
      return (
        <div className={`_av-field-viewItem-root flex-1 col justify-center align-baseline ${this.props.fieldItem.withoutPaddingAndMargin ? '' : 'pad-8-0'}`}
          style={this.props.style}
          ref={this.props.refOnRootDiv}
        >
          <VKToolButton
            IconCompact={Icon20Add}
            IconRegular={Icon24Add}
            direction='column'
            style={this.props.fieldItem.buttonStyle}
            onClick={(e) => {
              if (this.props.$objectDocument) {
                const classInstance = this.props.$objectDocument.state._objectDocument.Class;
                const moduleDefinition = classInstance.classModuleDefinitions.find(m => m.id === classInstance.id);
                if (moduleDefinition) {
                  const methodOnButton = moduleDefinition.methods[this.props.fieldItem.label];
                  if (methodOnButton) {
                    methodOnButton({ $objectDocument: this.props.$objectDocument, e })
                  }
                }

                this.props.onButtonClickFunc({ label: this.props.fieldItem.label, e });
              }
            }}
          >{(this.props.fieldItem.iconName && (<AVIcon name={this.props.fieldItem.iconName}></AVIcon>)) || this.props.fieldItem.label || 'button'}
          </VKToolButton>
          {this.props.children}
        </div>
      )
    }
    
    if (this.props.fieldItem.viewItemType === 'vk-cell-button') {
      return (
        <div className={`_av-field-viewItem-root flex-1 col justify-center align-baseline ${this.props.fieldItem.withoutPaddingAndMargin ? '' : 'pad-8-0'}`}
          style={this.props.style}
          ref={this.props.refOnRootDiv}
        >
          <VKCellButton
            style={this.props.fieldItem.buttonStyle}
            onClick={(e) => {
              if (this.props.$objectDocument) {
                const classInstance = this.props.$objectDocument.state._objectDocument.Class;
                const moduleDefinition = classInstance.classModuleDefinitions.find(m => m.id === classInstance.id);
                if (moduleDefinition) {
                  const methodOnButton = moduleDefinition.methods[this.props.fieldItem.label];
                  if (methodOnButton) {
                    methodOnButton({ $objectDocument: this.props.$objectDocument, e })
                  }
                }

                this.props.onButtonClickFunc({ label: this.props.fieldItem.label, e });
              }
            }}
          >{(this.props.fieldItem.iconName && (<AVIcon name={this.props.fieldItem.iconName}></AVIcon>)) || this.props.fieldItem.label || 'button'}
          </VKCellButton>
          {this.props.children}
        </div>
      )
    }
    
    if (this.props.fieldItem.viewItemType === 'vk-icon-button') {
      return (
        <div className={`_av-field-viewItem-root flex-1 col justify-center align-baseline ${this.props.fieldItem.withoutPaddingAndMargin ? '' : 'pad-8-0'}`}
          style={this.props.style}
          ref={this.props.refOnRootDiv}
        >
          <VKIconButton
            style={this.props.fieldItem.buttonStyle}
            onClick={(e) => {
              if (this.props.$objectDocument) {
                const classInstance = this.props.$objectDocument.state._objectDocument.Class;
                const moduleDefinition = classInstance.classModuleDefinitions.find(m => m.id === classInstance.id);
                if (moduleDefinition) {
                  const methodOnButton = moduleDefinition.methods[this.props.fieldItem.label];
                  if (methodOnButton) {
                    methodOnButton({ $objectDocument: this.props.$objectDocument, e })
                  }
                }

                this.props.onButtonClickFunc({ label: this.props.fieldItem.label, e });
              }
            }}
          >{(this.props.fieldItem.iconName && (<AVIcon name={this.props.fieldItem.iconName}></AVIcon>)) || this.props.fieldItem.label || 'button'}
            <Icon16Delete />
          </VKIconButton>
          {this.props.children}
        </div>
      )
    }
    
    if (this.props.fieldItem.viewItemType === 'vk-subnavigation-button') {
      return (
        <div className={`_av-field-viewItem-root flex-1 col justify-center align-baseline ${this.props.fieldItem.withoutPaddingAndMargin ? '' : 'pad-8-0'}`}
          style={this.props.style}
          ref={this.props.refOnRootDiv}
        >
          <VKSubnavigationButton
            style={this.props.fieldItem.buttonStyle}
            onClick={(e) => {
              if (this.props.$objectDocument) {
                const classInstance = this.props.$objectDocument.state._objectDocument.Class;
                const moduleDefinition = classInstance.classModuleDefinitions.find(m => m.id === classInstance.id);
                if (moduleDefinition) {
                  const methodOnButton = moduleDefinition.methods[this.props.fieldItem.label];
                  if (methodOnButton) {
                    methodOnButton({ $objectDocument: this.props.$objectDocument, e })
                  }
                }

                this.props.onButtonClickFunc({ label: this.props.fieldItem.label, e });
              }
            }}
          >{(this.props.fieldItem.iconName && (<AVIcon name={this.props.fieldItem.iconName}></AVIcon>)) || this.props.fieldItem.label || 'button'}
          </VKSubnavigationButton>
          {this.props.children}
        </div>
      )
    }

    if (this.props.fieldItem.viewItemType === 'icon') {
      return (
        <div className='_av-field-viewItem-root flex-1 row'
          style={this.props.style}
          ref={this.props.refOnRootDiv}
        >
          <AVIcon name={this.props.fieldItem.name}></AVIcon>
          {this.props.children}
        </div>
      )
    }
    if (this.props.fieldItem.viewItemType === 'gazprombank progress bar') {
      return (
        <div className='_av-field-viewItem-root flex-1 row'
          style={this.props.style}
          ref={this.props.refOnRootDiv}
        >
          <div className='flex-1 pos-rel height-8px bg-gaz-progress-empty border-radius-8px'>
            <div className='width-25prc height-100prc bg-gaz-progress-four border-radius-8px'></div>
            <div className='width-5prc pos-abs top-0 height-100prc bg-gaz-progress-fill border-radius-8px animation-gaz-progress'></div>
          </div>
          {this.props.children}
        </div>
      )
    }
    if (this.props.fieldItem.viewItemType === 'gazprombank progress bar page2') {
      return (
        <div className='_av-field-viewItem-root flex-1 row'
          style={this.props.style}
          ref={this.props.refOnRootDiv}
        >
          <div className='flex-1 pos-rel height-8px bg-gaz-progress-empty border-radius-8px'>
            <div className='width-50prc height-100prc bg-gaz-progress-four border-radius-8px'></div>
            <div className='width-25prc pos-abs top-0 height-100prc bg-gaz-progress-fill border-radius-8px animation-gaz-progress'></div>
          </div>
          {this.props.children}
        </div>
      )
    }
    if (this.props.fieldItem.viewItemType === 'gazprombank progress bar page3') {
      return (
        <div className='_av-field-viewItem-root flex-1 row'
          style={this.props.style}
          ref={this.props.refOnRootDiv}
        >
          <div className='flex-1 pos-rel height-8px bg-gaz-progress-empty border-radius-8px'>
            <div className='width-75prc height-100prc bg-gaz-progress-four border-radius-8px'></div>
            <div className='width-50prc pos-abs top-0 height-100prc bg-gaz-progress-fill border-radius-8px animation-gaz-progress'></div>
          </div>
          {this.props.children}
        </div>
      )
    }
    if (this.props.fieldItem.viewItemType === 'gazprombank progress bar page4') {
      return (
        <div className='_av-field-viewItem-root flex-1 row'
          style={this.props.style}
          ref={this.props.refOnRootDiv}
        >
          <div className='flex-1 pos-rel height-8px bg-gaz-progress-empty border-radius-8px'>
            <div className='width-100prc height-100prc bg-gaz-progress-four border-radius-8px'></div>
            <div className='width-75prc pos-abs top-0 height-100prc bg-gaz-progress-fill border-radius-8px animation-gaz-progress'></div>
          </div>
          {this.props.children}
        </div>
      )
    }
    
    if (this.props.fieldItem.viewItemType === 'gazprombank change credit parameters') {
      const calcMonthPay = () => {
        if (!this.Host.gazCreditFirstPageData?.['Желаемая сумма']) {
          return '168 823'
        }
        const years = this.getPureValueFromFormatted(this.Host.gazCreditFirstPageData['Срок кредита']) / 12;
        const payPerYear = this.getPureValueFromFormatted(this.Host.gazCreditFirstPageData['Желаемая сумма']) * 0.2;
        const SumWithProcent = this.getPureValueFromFormatted(this.Host.gazCreditFirstPageData['Желаемая сумма']) + (payPerYear * years);
        const monthPay = SumWithProcent / this.getPureValueFromFormatted(this.Host.gazCreditFirstPageData['Срок кредита']);
        return formatNumber(`### ###.`, Math.round(monthPay))
      }
      return (
        <div className='_av-field-viewItem-root flex-1 pad-15-24-19 bg-gaz-change-credit-parameters border-radius-12px z-index-100'
          style={this.props.style}
          ref={this.props.refOnRootDiv}
        >
          <div className='flex-1 row space-between'>
            <div className='row'>
              <div>
                <div className='color-gaz-label font-size-14px font-weight-400'>Сумма кредита</div>
                <div className='margin-top-4 font-size-20px font-weight-600'>
                  {this.Host.gazCreditFirstPageData?.['Желаемая сумма'] ? (this.Host.gazCreditFirstPageData?.['Желаемая сумма']) : '5 000 000 ₽'}
                </div>
              </div>
              <div className='margin-left-32'>
                <div className='color-gaz-label font-size-14px font-weight-400'>Срок кредита</div>
                <div className='margin-top-4 font-size-20px font-weight-600'>
                  {this.Host.gazCreditFirstPageData?.['Срок кредита'] ? (this.getPureValueFromFormatted(this.Host.gazCreditFirstPageData?.['Срок кредита']) + ' месяцев') : '60 месяцев'}
                </div>
              </div>
              <div className='margin-left-32'>
                <div className='color-gaz-label font-size-14px font-weight-400'>Ежемесячный платеж</div>
                <div className='margin-top-4 font-size-20px font-weight-600'>от {calcMonthPay()} ₽</div>
              </div>
            </div>
            <div className='row align-center'>
              <AVButton
                style={{
                  border: '0px',
                  fontSize: '16px',
                  height: '40px',
                  padding: '0 16px',
                  color: 'black',
                  background: '#0a0a0b0f'
                }}
                onClick={e => {
                  this.showCustomPopup({
                    content: (<div style={{ background: 'rgba(10,10,11,.72)' }} className='row justify-center align-center height-100vh'>
                      <div style={{ width: '1224px', opacity: 1 }} className="bg-white">
                        <AVObjectDocument
                          objectDocumentPath={'Domains/workspace/Domains/mTLA7zmXmQGvH5j3GexV/Domains/2PoyIkLXCEUWgkR7lggL/Classes/DJNEqaFDFmy5hCzOHQx1/ObjectDocuments/KE1ZI6NN9BMFZv57VjIR'}
                          onButtonClickFunc={({ label, e }) => {
                            if (label === 'Сохранить') {
                              this.closeCustomPopup()
                            }
                          }}
                          noOkCancelPanel
                        ></AVObjectDocument>
                      </div>
                    </div>)
                  })
                }}         
              >
                Изменить
              </AVButton>
            </div>
          </div>
          {this.props.children}
        </div>
      )
    }

    if (this.props.fieldItem.viewItemType === 'gazprombank carusel banners') {
      return (
        <div className='_av-field-viewItem-root'
          style={this.props.style}
          ref={this.props.refOnRootDiv}>
          <div className="row space-around">
            <div className='pos-rel col align-center' style={{ height: '560px', width: '400px', background: '#7b73fc', borderRadius: '16px' }}>
              <button className='margin-top-32' style={{ padding: '10px', border: 'none', borderRadius: '8px' }}>Сбережения</button>
              <div className='row justify-center margin-top-16 text-center' style={{ fontSize: '28px', lineHeight: '32px', fontWeight: '600', color: '#1e222e' }}>Накопительный счет</div>
              <div className='margin-top-12'>Повышенная ставка новым клиентам</div>
              <img className="pos-abs" style={{ top: 0, left: 0, width: '100%', height: '100%' }} src="https://cdn.gpb.ru/upload/files/bve/5a5/7anfqgs36p7t0chnp2l6n376f4s3brtv/x1_Head-banner-Desktop_960x1120px_FRK-NS-16_5_9.12.25.png" alt="Накопительный счет "></img>
            </div>
            <div className='pos-rel col align-center' style={{ height: '560px', width: '400px', background: '#3356d7', borderRadius: '16px' }}>
              <button className='margin-top-32' style={{ padding: '10px', border: 'none', borderRadius: '8px' }}>Акция</button>
              <label className='row justify-center margin-top-16 text-center' style={{ fontSize: '28px', lineHeight: '32px', fontWeight: '600', color: '#1e222e' }}>
                100% кэшбэк в супермаркетах</label>
              <div className='margin-top-12'>По дебетовой карте</div>
              <img className="pos-abs" style={{top: 0, left: 0, width: '100%', height: '100%'}} src="https://cdn.gpb.ru/upload/files/bve/dc5/ntputyar9cd1dyed7yd6us6eqcdnk2wh/x1_Head-banner-Desktop_960x1120px_DK-cashback-100_.png" alt="100% кэшбэк в супермаркетах"></img>
            </div>
            <div className='pos-rel col align-center' style={{ height: '560px', width: '400px', background: '#5e81ff', borderRadius: '16px' }}>
              <button className='margin-top-32' style={{ padding: '10px', border: 'none', borderRadius: '8px' }}>Валюта</button>
              <div className='row justify-center margin-top-16 text-center' style={{ fontSize: '28px', lineHeight: '32px', fontWeight: '600', color: '#1e222e' }}>Доллары нового образца</div>
              <div className='margin-top-12'>Без комиссии в офисах Газпромбанка</div>
              <img className="pos-abs" style={{ top: 0, left: 0, width: '100%', height: '100%' }} src="https://cdn.gpb.ru/upload/files/bve/8ea/h6rqo6uimcrpxv7uzd36u1di5tcqruj3/x1_Head-banner-Desktop-960x1120px_Dollary-novogo-obraztsa.png" alt="Доллары нового образца"></img>
            </div>
          </div>
          {this.props.children}
        </div>
      )
    }


    // if (this.props.fieldItem.viewItemType === 'tabs') {
    //   return (
    //       <div className='flex-1 pad-8'
    //            style={this.props.style}
    //            ref={this.props.refOnRootDiv}
    //       >
    //         <div className='_tab-container flex-1'>
    //           <div className='_tab-head row'>
    //             <div className='pad-0-4 border'>tab 1</div>
    //             <div className='flex-1'></div>
    //           </div>
    //           <div className='_tab-body pad-8 border'>
    //             tab body
    //           </div>
    //         </div>
    //         {this.props.children}
    //       </div>
    //   )
    // }
    return (
      <div className={`_av-field-root flex-1 row align-start`}
        style={this.props.style}
        ref={this.props.refOnRootDiv}
        tabIndex="0"
      >
        <div className='flex-1 col'>
          <div className={`flex-1 ${this._calcLabelPosition() === 'top' ? '' : 'row'}`}>
            {(!this._calcIsLabelHidden() && this._calcLabelPosition() !== 'right') && (
              <AVLabel
                className={`pad-0-4-0-0 ${this.props.fieldItem.variant === 'input+range' ? (this.state.isFocusedState ? 'color-gaz-label-focused' : 'color-gaz-label') : ''}`}
                color={this.props.fieldItem?.style?.color}
                justifyMode={(this.props.fieldItem.variant === 'input+range' || this.props.fieldItem.variant === 'tags-buttons' || this.props.fieldItem.variant === 'radio-buttons') ? 'start' : 'center'}
              >{this._buildLabel()}</AVLabel>
            )}
            {this._renderInput(
              {
                _value: this.state._value,
                readOnly: this.props.readOnly || this.props.fieldItem.isReadOnly || this.props.fieldItem.isComputed,
                onChangeFunc: this._onChange,
                fieldItem: this.props.fieldItem,
              }
            )}
            {this._calcLabelPosition() === 'right' && (
              <AVLabel
                className={`pad-0-4-0-0`}
                color={this.props.fieldItem?.style?.color}
                justifyMode={this.props.fieldItem.variant === 'input+range' ? 'start' : 'center'}
              >{this._buildLabel()}</AVLabel>
            )}
          </div>
          {this.props.fieldItem.infoMessage && (
            <div className="row align-start margin-top-6 font-size-14px color-gaz-info">
              <AVIcon name='informer'></AVIcon>
              <span className='margin-left-4 line-height-16px'>{this.props.fieldItem.infoMessage}</span>
            </div>
          )}
          {this.state.isRequiredMessageRendered && (
            <div className="row align-start margin-top-4 font-size-14px color-gaz-error">
              <AVIcon name='informerError'></AVIcon>
              <span className='margin-left-4 line-height-16px'>Обязательное поле</span>
            </div>
          )}
          {this.state.isInvalidMessageRendered && (
            <div className="row align-start margin-top-4 font-size-14px color-gaz-error">
              <AVIcon name='informerError'></AVIcon>
              <span className='margin-left-4 line-height-16px'>{this.state.invalidMessage}</span>
            </div>
          )}
        </div>
        {this.props.children}
      </div>
    )
  }
  
  _buildLabel() {
    if (this.props.fieldItem.labelPartWhichHaveLinkUrl) {
      const labelArr = this.props.fieldItem.label.split(this.props.fieldItem.labelPartWhichHaveLinkUrl);
      return (
        <span>
          <span>{labelArr[0]}</span>
          <a href={this.props.fieldItem.linkUrlForLabelPart} target="_blank">{this.props.fieldItem.labelPartWhichHaveLinkUrl}</a>
          <span>{labelArr[1]}</span>
        </span>
      )
    } else {
      return (this.props.fieldItem.label || this.props.fieldItem.name)
    }
  }

  _renderInput({_value, readOnly, onChangeFunc, fieldItem}) {
    let value = _value === null ? (fieldItem.defaultValue || null) : _value
    if (fieldItem.isComputed && fieldItem.computeFunction) {
      let f = new Function('rowIdx', fieldItem.computeFunction);
      f = f.bind(this.props.$objectDocument.state._newData);
      // console.log('fieldItem.isComputed rowIdxInGrid', this.props.rowIdxInGrid);
      value = f(this.props.rowIdxInGrid);
      // console.log('fieldItem.isComputed value', value);
      if (value !== this._computedValueNotified) {
        this.props.onChangeFunc(value);
        this._computedValueNotified = value;
      }
    }
    let inputElement;
    if (fieldItem.dataType === 'null') {
      inputElement = (
          <div className="flex-1"></div>
      )
    }
    if (!fieldItem.dataType || fieldItem.dataType === 'string') {
      inputElement = (
        <AVFieldOriginal.styles.input
          className="flex-1"
          autoComplete="off"
          placeholder={fieldItem.placeholder}
          value={(value === null || value === undefined) ? '' : value}
          readOnly={readOnly}
          onChange={onChangeFunc}
          onBlur={this.props.onBlurFunc}
        ></AVFieldOriginal.styles.input>
      );
      if (fieldItem.variant === 'textarea') {
        inputElement = (
          <AVFieldOriginal.styles.textarea
            className="flex-1"
            autoComplete="off"
            rows={16}
            placeholder={fieldItem.placeholder}
            value={(value === null || value === undefined) ? '' : value}
            readOnly={readOnly}
            onChange={onChangeFunc}
            onBlur={this.props.onBlurFunc}
          ></AVFieldOriginal.styles.textarea>
        );
      }
      if (fieldItem.variant === 'vk-input') {
        inputElement = (
          <VKInput
            className="flex-1"
            autoComplete="off"
            placeholder={fieldItem.placeholder}
            value={(value === null || value === undefined) ? '' : value}
            disabled={readOnly}
            onChange={onChangeFunc}
            onBlur={this.props.onBlurFunc}
          ></VKInput>
        );
        
        if (fieldItem.isLabelVkFormItem) {
          inputElement = (
            <vkui.FormItem
              className='flex-1'
              htmlFor={fieldItem.label}
              top={fieldItem.label}
              required={fieldItem.required}
            >
              <vkui.Input
                id={fieldItem.label}
                name={fieldItem.label}
                placeholder={fieldItem.placeholder}
                value={(value === null || value === undefined) ? '' : value}
                disabled={readOnly}
                onChange={onChangeFunc}
                onBlur={this.props.onBlurFunc}
                required={fieldItem.required}
              ></vkui.Input>
            </vkui.FormItem>
          );
        }
      }

      if (fieldItem.variant === 'vk-textarea') {
        inputElement = (
          <VKTextarea
            className="flex-1"
            autoComplete="off"
            placeholder={fieldItem.placeholder}
            value={(value === null || value === undefined) ? '' : value}
            disabled={readOnly}
            onChange={onChangeFunc}
            onBlur={this.props.onBlurFunc}
          ></VKTextarea>
        );
      } 
      
      
      if (fieldItem.variant === 'vk-select') {
        inputElement = (
          <VKSelect
            className="flex-1"
            autoComplete="off"
            placeholder={fieldItem.placeholder}
            value={(value === null || value === undefined) ? '' : value}
            options={fieldItem.valuesList?.split('||').map(str => str.trim()).map(str => ({ value: str, label: str }))}
            disabled={readOnly}
            onChange={(_, value) => {
              this.setState({ _value: value })
              this.props.onChangeFunc(value)
            }}
            onBlur={this.props.onBlurFunc}
          ></VKSelect>
        );
        if (fieldItem.isLabelVkFormItem) {
          inputElement = (
            <vkui.FormItem
              className='flex-1'
              htmlFor={fieldItem.label}
              top={fieldItem.label}
              required={fieldItem.required}
            >
              <vkui.Select
                id={fieldItem.label}
                name={fieldItem.label}
                placeholder={fieldItem.placeholder}
                value={(value === null || value === undefined) ? '' : value}
                options={fieldItem.valuesList?.split('||').map(str => str.trim()).map(str => ({ value: str, label: str }))}
                disabled={readOnly}
                onChange={(_, value) => {
                  this.setState({ _value: value })
                  this.props.onChangeFunc(value)
                }}
                onBlur={this.props.onBlurFunc}
                required={fieldItem.required}
              ></vkui.Select>
            </vkui.FormItem>
          );
        }

      }
      
      if (fieldItem.variant === 'vk-date-input') {
        inputElement = (
          <VKDateInput
            className="flex-1"
            autoComplete="off"
            placeholder={fieldItem.placeholder}
            value={(value === null || value === undefined) ? '' : typeof value === 'string' ? new Date(value) : value}
            disabled={readOnly}
            onChange={date => {
              this.setState({ _value: date })
              this.props.onChangeFunc(date.toString())
            }}
            onBlur={this.props.onBlurFunc}
          ></VKDateInput>
        );
      }
      
      if (fieldItem.variant === 'vk-date-range-input') {
        inputElement = (
          <VKDateRangeInput
            className="flex-1"
            autoComplete="off"
            placeholder={fieldItem.placeholder}
            value={(value === null || value === undefined) ? undefined : (typeof value[0] === 'string' || typeof value[1] === 'string' ) ? value.map(ds => ds ? new Date(ds) : null) : value }
            disabled={readOnly}
            onChange={dateRange => {
              console.log('VKDateRangeInput value', dateRange);
              this.setState({ _value: dateRange })
              this.props.onChangeFunc(dateRange.map(d => d?.toString() || null))
            }}
            onBlur={this.props.onBlurFunc}
          ></VKDateRangeInput>
        );
      }

      if (fieldItem.variant === 'select' && fieldItem.valuesList) {
        let valuesArr
        if (Array.isArray(fieldItem.valuesList)) {
          valuesArr = fieldItem.valuesList;
        } else if (typeof fieldItem.valuesList === 'function') {
          valuesArr = fieldItem.valuesList();
        } else {
          valuesArr = fieldItem.valuesList.split('||');
        }
        const trimedValuesArr = valuesArr.map(str => str.trim());
        inputElement = (
          <AVFieldOriginal.styles.select
            className="flex-1"
            autoComplete="off"
            value={(value === null || value === undefined) ? (fieldItem.defaultValue || '') : value}
            readOnly={readOnly}
            onChange={onChangeFunc}
          >
            {!fieldItem.isEmptyOptionHidden && (
              <option value=""></option>
            )}
            {trimedValuesArr.map(str => (
              <option key={str} value={str}>{str}</option>
            ))}
          </AVFieldOriginal.styles.select>
        )
      }
      if (fieldItem.variant === 'vk-segmented-control') {
        inputElement = (
          <vkui.SegmentedControl
            className="flex-1"
            autoComplete="off"
            size={fieldItem.size || 'm'}
            placeholder={fieldItem.placeholder}
            value={(value === null || value === undefined) ? '' : value}
            options={fieldItem.valuesList?.split('||').map(str => str.trim()).map(str => ({ value: str, label: str }))}
            disabled={readOnly}
            onChange={(_, value) => {
              this.setState({ _value: value })
              this.props.onChangeFunc(value)
            }}
            onBlur={this.props.onBlurFunc}
          ></vkui.SegmentedControl>
        );
        if (fieldItem.isLabelVkFormItem) {
          inputElement = (
            <vkui.FormItem
              className='flex-1'
              htmlFor={fieldItem.label}
              top={fieldItem.label}
              required={fieldItem.required}
            >
              <vkui.SegmentedControl
                id={fieldItem.label}
                name={fieldItem.label}
                size={fieldItem.size || 'm'}
                placeholder={fieldItem.placeholder}
                value={(value === null || value === undefined) ? '' : value}
                options={fieldItem.valuesList?.split('||').map(str => str.trim()).map(str => ({ value: str, label: str }))}
                disabled={readOnly}
                onChange={(value) => {
                  this.setState({ _value: value })
                  this.props.onChangeFunc(value)
                }}
                onBlur={this.props.onBlurFunc}
                required={fieldItem.required}
              ></vkui.SegmentedControl>
            </vkui.FormItem>
          );
        }

      }
      if (fieldItem.variant === 'tags-buttons' && fieldItem.valuesList) {
        let valuesArr
        if (Array.isArray(fieldItem.valuesList)) {
          valuesArr = fieldItem.valuesList;
        } else if (typeof fieldItem.valuesList === 'function') {
          valuesArr = fieldItem.valuesList();
        } else {
          valuesArr = fieldItem.valuesList.split('||');
        }
        const trimedValuesArr = valuesArr.map(str => str.trim());
        
        const selectedStyle = { padding: '12px 16px', color: '#fff', fontWeight: 400, lineHeight: fieldItem.lineHeight || '20px', background: '#1e222e', border: 'none', borderRadius: '100px', transition: 'background .2s' };
        const unselectedStyle = { padding: '12px 16px', color: '#1e222e', fontWeight: 400, lineHeight: fieldItem.lineHeight || '20px', background: '#eaecf4', border: 'none', borderRadius: '100px', transition: 'background .2s' };
        // const firstButtonStyle = trimedValuesArr[0] === value ? selectedStyle : unselectedStyle;
        // let secondButtonStyle = trimedValuesArr[1] === value ? selectedStyle : unselectedStyle;
        // secondButtonStyle = this.deepClone(secondButtonStyle); // клон чтобы к соседу не применялось
        // secondButtonStyle.marginLeft = '8px'; 
        inputElement = (
          <div className={`row flex-wrap gap-8-8 ${!fieldItem.isLabelHidden ? 'margin-top-12' : ''}`}>
            {trimedValuesArr.map(str => {
              return (
                <AVButton
                  key={str}
                  style={str === value ? selectedStyle : unselectedStyle}
                  onClick={() => {
                    this.setState({
                      _value: str,
                      isInvalidState: false,
                      isInvalidMessageRendered: false,
                    });
                    this.props.onChangeFunc(str)
                  }}
                  disabled={readOnly}
                >{str}</AVButton>
              )
            })}
            {/* <AVButton
              style={firstButtonStyle}
              onClick={() => {
                this.setState({
                  _value: trimedValuesArr[0],
                  isInvalidState: false,
                  isInvalidMessageRendered: false,
                });
                this.props.onChangeFunc(trimedValuesArr[0])
              }}
              disabled={readOnly}
            >{trimedValuesArr[0]}</AVButton>
            <AVButton
              style={secondButtonStyle}
              onClick={() => {
                this.setState({
                  _value: trimedValuesArr[1],
                  isInvalidState: false,
                  isInvalidMessageRendered: false,
                });
                this.props.onChangeFunc(trimedValuesArr[1])
              }}
              disabled={readOnly}
            >{trimedValuesArr[1]}</AVButton> */}
          </div>
        )
      }

      if (fieldItem.variant === 'radio-buttons' && fieldItem.valuesList) {
        let valuesArr
        if (Array.isArray(fieldItem.valuesList)) {
          valuesArr = fieldItem.valuesList;
        } else if (typeof fieldItem.valuesList === 'function') {
          valuesArr = fieldItem.valuesList();
        } else {
          valuesArr = fieldItem.valuesList.split('||');
        }
        const trimedValuesArr = valuesArr.map(str => str.trim());
        
        inputElement = (
          <div className='margin-top-12'>
            {trimedValuesArr.map(str => (
              <div key={str} className='row margin-top-12 cursor-pointer'
                onClick={() => {
                  this.setState({
                    _value: str,
                    isInvalidState: false,
                    isInvalidMessageRendered: false,
                  });
                  this.props.onChangeFunc(str)
                }}
              >
                <AVFieldOriginal.styles.gazprombankRadioInput
                  className={`row pos-rel width-20px height-20px align-center justify-center ${value === str ? 'bg-gaz-radio' : 'bg-white border-gaz-radio'} border-radius-50prc cursor-pointer`}
                >
                  <input
                    className='margin-0 opacity-0 cursor-pointer'
                    type='radio'
                    name={fieldItem.name}
                    checked={value === str}
                    disabled={readOnly}
                  ></input>
                </AVFieldOriginal.styles.gazprombankRadioInput>
                <AVLabel className='margin-left-8 cursor-pointer'>{str}</AVLabel>
              </div>
            ))}
          </div>
        )
      }

      if (fieldItem.variant === 'date') {
        inputElement = (
          <AVFieldOriginal.styles.input
                className="flex-1"
                autoComplete="off"
                type="date"
                value={(value === null || value === undefined) ? '' : value}
                readOnly={readOnly}
                onChange={onChangeFunc}
          ></AVFieldOriginal.styles.input>
        )
      }
      if (fieldItem.variant === 'Gazprombank-string') {
        // let gazInputRef;
        this._labelFontSizeClassName = this.state._value ? 'font-size-14px' : this._labelFontSizeClassName;
        let borderGaz = this.state.isInvalidState ? 'border-gaz-error' : ((value || value === 0) ? 'border-gaz-success' : 'border-gaz');
        if (this.state.isFocusedState) {
          borderGaz = 'border-gaz-accent'
        }
        inputElement = (
          <div className={`_inputElement pos-rel flex-1 col justify-center height-56px ${borderGaz} border-radius-8px cursor-text`}
            onClick={async () => {
              this._labelFontSizeClassName = 'font-size-14px';
              this.setState({ isInputRendered: true }, () => {
                this.gazInputRef.focus();
              })
              if (this.props.fieldItem.searchInClassId) {
                this.optionsListRef.removeAttribute('hidden');
                window.document.addEventListener('click', this._eventListenerGazSelect);
              }
            }}
          >
            <AVLabel className={`margin-left-16 ${this.state.isInputRendered ? 'transform-y-5px' : ''} ${this._labelFontSizeClassName} font-weight-400 ${this.state.isFocusedState ? 'color-gaz-label-focused' : 'color-gaz-label'} transition-ease z-index-10 cursor-text`} justifyMode="start">{fieldItem.label}</AVLabel>
            <AVFieldOriginal.styles.gazprombankInput
              className="flex-1 margin-left-16"
              ref={el => this.gazInputRef = el}
              hidden={!this.state.isInputRendered}
              size={fieldItem.size}
              autoComplete="off"
              value={(value === null || value === undefined) ? '' : value}
              readOnly={readOnly}
              onChange={this.searchInClassObjectDocuments ? (e) => {
                this.searchInClassObjectDocumentsFiltered = this.searchInClassObjectDocuments.filter(o => o.label.includes(e.target.value));
                if (this.searchInClassObjectDocumentsFiltered.length === 0) {
                  this.searchInClassObjectDocumentsFiltered.notFound = true;
                }
                onChangeFunc(e);
              } : onChangeFunc}
              onBlur={() => {
                if (!value && value !== 0) {
                  this._labelFontSizeClassName = 'font-size-16px';
                  this.setState({ isInputRendered: false })
                }
                this.setState({ isFocusedState: false })
                this.props.onBlurFunc();
                
                this.searchInClassObjectDocumentsFiltered = [];
              }}
              onFocus={() => this.setState({
                isFocusedState: true,
                isInvalidState: false,
                isRequiredMessageRendered: false,
              })}
            ></AVFieldOriginal.styles.gazprombankInput>
            {this.props.fieldItem.icon ? (<AVIcon className={`pos-abs right-16px`} name={this.props.fieldItem.icon}></AVIcon>) : (
              <AVIcon name="fieldSuccess" className={`pos-abs right-16px ${this.state.isInvalidState || this.state.isFocusedState || (!value && value !== 0) ? 'no-display' : ''} `}></AVIcon>
            )}
            <div ref={el => this.optionsListRef = el}
              hidden
              style={{ height: '195px', bottom: '-207px', padding: '8px' }}
              className='_dropdown-list pos-abs rl-0 bg-white border-radius-12px z-index-100 box-shadow cursor-default'
            >
              <div ref={scrolllArea => this.gazSelectScrollableAreaRef = scrolllArea} style={{ height: '175px' }} className="bg-white z-index-100 scroll-y gaz-select-thin-scrollbar cursor-pointer">
                {this.searchInClassObjectDocumentsFiltered.notFound && (
                  <div style={{ padding: '16px 14px' }}>
                    Ничего не нашлось. Попробуйте написать по-другому
                  </div>
                )}
                {(this.searchInClassObjectDocumentsFiltered?.length > 0 || this.searchInClassObjectDocumentsFiltered.notFound ? this.searchInClassObjectDocumentsFiltered : this.searchInClassObjectDocuments).map(o => (o.name || o.label || o.value)).map(str => (
                  <div
                    key={str}
                    ref={selectItemRef => this.gazSelectItemsRefsObj[str] = selectItemRef}
                    style={{ padding: '16px 14px' }}
                    className={`font-weight-400 ${value === str ? 'color-gaz-accent bg-gaz-field-selected' : ''} bg-gaz-field-hover cursor-pointer`}
                    onClick={(e) => {
                      setTimeout(() => { // потому что онКлик выше в диве сеттит
                        this.optionsListRef.setAttribute('hidden', '');
                        window.document.removeEventListener('click', this._eventListenerGazSelect);
                        this.setState({ isFocusedState: false });
                      })
                      this.setState({ _value: str });
                      this.props.onChangeFunc(str);
                    }}
                  >{str}</div>
                ))}
              </div>
            </div>
          </div>
        )
      }
      if (fieldItem.variant === 'Gazprombank-string-number') {
        // let gazInputRef;
        let borderGaz = this.state.isInvalidState ? 'border-gaz-error' : (value ? 'border-gaz-success' : 'border-gaz');
        if (this.state.isFocusedState) {
          borderGaz = 'border-gaz-accent'
        }
        inputElement = (
          <div className={`_inputElement pos-rel flex-1 col justify-center height-56px ${borderGaz} border-radius-8px cursor-text`}
            onClick={() => {
              this._labelFontSizeClassName = 'font-size-14px';
              this.setState({ isInputRendered: true }, () => {
                this.gazInputRef.focus();
              })
            }}
          >
            <AVLabel className={`margin-left-16 ${this.state.isInputRendered ? 'transform-y-5px' : ''} ${this._labelFontSizeClassName} font-weight-400 ${this.state.isFocusedState ? 'color-gaz-label-focused' : 'color-gaz-label'} transition-ease z-index-10 cursor-text`} justifyMode="start">{fieldItem.label}</AVLabel>
            <AVFieldOriginal.styles.gazprombankInput
              className="flex-1 margin-left-16"
              ref={el => this.gazInputRef = el}
              hidden={!this.state.isInputRendered}
              autoComplete="off"
              value={(value === null || value === undefined) ? '' : value}
              readOnly={readOnly}
              onChange={onChangeFunc}
              onKeyPress={evt => {
                this._blockNonDigitsToEnter(evt)
              }}
              onBlur={() => {
                if (!value) {
                  this._labelFontSizeClassName = 'font-size-16px';
                  this.setState({ isInputRendered: false })
                }
                this.setState({ isFocusedState: false });
                this.props.onBlurFunc();
              }}
              onFocus={() => this.setState({
                isFocusedState: true,
                isInvalidState: false,
                isRequiredMessageRendered: false,
              })}
            ></AVFieldOriginal.styles.gazprombankInput>
            <AVIcon name="fieldSuccess" className={`pos-abs right-16px ${this.state.isInvalidState || this.state.isFocusedState || !value ? 'no-display' : ''} `}></AVIcon>
          </div>
        )
      }

      if (fieldItem.variant === 'Gazprombank-string-select') {
        let valuesArr
        if (Array.isArray(fieldItem.valuesList)) {
          valuesArr = fieldItem.valuesList;
        } else if (typeof fieldItem.valuesList === 'function') {
          valuesArr = fieldItem.valuesList();
        } else {
          valuesArr = fieldItem.valuesList.split('||');
        }
        const trimedValuesArr = valuesArr.map(str => str.trim());
        
        // let gazInputRef;
        // let optionsListRef;
        let borderGaz = this.state.isInvalidState ? 'border-gaz-error' : (value ? 'border-gaz-success' : 'border-gaz');
        if (this.state.isFocusedState) {
          borderGaz = 'border-gaz-accent'
        }
        inputElement = (
          <div className={`_inputElement pos-rel flex-1 col justify-center height-56px ${borderGaz} border-radius-8px cursor-text`}
            onClick={() => {
              this.optionsListRef.removeAttribute('hidden');
              this._labelFontSizeClassName = 'font-size-14px';
              this.setState({ isInputRendered: true }, () => {
                this.gazInputRef.focus();
              })              
              window.document.addEventListener('click', this._eventListenerGazSelect);
            }}
          >
            <AVLabel className={`margin-left-16 ${this.state.isInputRendered ? 'transform-y-5px' : ''} ${this._labelFontSizeClassName} font-weight-400 ${this.state.isFocusedState ? 'color-gaz-label-focused' : 'color-gaz-label'} z-index-10 transition-ease cursor-text`} justifyMode="start">{fieldItem.label}</AVLabel>
            <AVFieldOriginal.styles.gazprombankInput
              className="flex-1 margin-left-16"
              ref={el => this.gazInputRef = el}
              hidden={!this.state.isInputRendered}
              autoComplete="off"
              value={(value === null || value === undefined) ? '' : value}
              readOnly={true}
              onChange={onChangeFunc}
              onFocus={() => this.setState({
                isFocusedState: true,
                isInvalidState: false,
                isRequiredMessageRendered: false,
              })}
            ></AVFieldOriginal.styles.gazprombankInput>
            <AVIcon className='pos-abs right-16px' name='gazSelectArrow'></AVIcon>
            <div ref={el => this.optionsListRef = el}
              hidden
              style={{height: '195px', bottom: '-207px', padding: '8px'}}
              className='_dropdown-list pos-abs rl-0 bg-white border-radius-12px z-index-100 box-shadow cursor-default'
            >
              <div ref={scrolllArea => this.gazSelectScrollableAreaRef = scrolllArea} style={{ height: '175px' }} className="bg-white z-index-100 scroll-y gaz-select-thin-scrollbar cursor-pointer">
                {trimedValuesArr.map(str => (
                  <div
                    key={str}
                    ref={selectItemRef => this.gazSelectItemsRefsObj[str] = selectItemRef}
                    style={{padding: '16px 14px'}}
                    className={`font-weight-400 ${value === str ? 'color-gaz-accent bg-gaz-field-selected' : ''} bg-gaz-field-hover cursor-pointer`}
                    onClick={(e) => {
                      setTimeout(() => { // потому что онКлик выше в диве сеттит
                        this.optionsListRef.setAttribute('hidden', '');
                        window.document.removeEventListener('click', this._eventListenerGazSelect);
                        this.setState({ isFocusedState: false });
                      })
                      this.setState({ _value: str });
                      this.props.onChangeFunc(str);
                    }}
                  >{str}</div>
                ))}
              </div>
            </div>
          </div>
        )
      }
      if (fieldItem.variant === 'Gazprombank-email') {
        // let gazInputRef;
        let borderGaz = this.state.isInvalidState ? 'border-gaz-error' : (value ? 'border-gaz-success' : 'border-gaz');
        if (this.state.isFocusedState) {
          borderGaz = 'border-gaz-accent'
        }
        inputElement = (
          <div className={`_inputElement pos-rel flex-1 col justify-center height-56px ${borderGaz} border-radius-8px cursor-text`}
            onClick={() => {
              this._labelFontSizeClassName = 'font-size-14px';
              this.setState({ isInputRendered: true }, () => {
                this.gazInputRef.focus();
              })
            }}
          >
            <AVLabel className={`margin-left-16 ${this.state.isInputRendered ? 'transform-y-5px' : ''} ${this._labelFontSizeClassName} font-weight-400 ${this.state.isFocusedState ? 'color-gaz-label-focused' : 'color-gaz-label'} transition-ease z-index-10 cursor-text`} justifyMode="start">{fieldItem.label}</AVLabel>
            <AVFieldOriginal.styles.gazprombankInput
              className="flex-1 margin-left-16"
              ref={el => this.gazInputRef = el}
              hidden={!this.state.isInputRendered}
              autoComplete="off"
              value={(value === null || value === undefined) ? '' : value}
              readOnly={readOnly}
              onChange={onChangeFunc}
              onBlur={() => {
                if (!value) {
                  this._labelFontSizeClassName = 'font-size-16px';
                  this.setState({ isInputRendered: false })
                }
                if (value) {
                  if (!validator.validate(value)) {
                    this.setState({
                      isInvalidState: true,
                      isInvalidMessageRendered: true,
                      invalidMessage: 'Проверьте адрес почты',
                    })
                  }
                }
                this.setState({ isFocusedState: false });
                this.props.onBlurFunc();
              }}
              onFocus={() => this.setState({
                isFocusedState: true,
                isInvalidState: false,
                isInvalidMessageRendered: false,
                isRequiredMessageRendered: false,
              })}
            ></AVFieldOriginal.styles.gazprombankInput>
            <AVIcon name="fieldSuccess" className={`pos-abs right-16px ${this.state.isInvalidState || this.state.isFocusedState || !value ? 'no-display' : ''} `}></AVIcon>
          </div>
        )
      }
      
      if (fieldItem.variant === 'Gazprombank-tel') {
        // let gazInputRef;
        this._labelFontSizeClassName = 'font-size-14px'; // маска вот, поэтому сразу 14
        value = (value === null || value === undefined) ? '+7 (___) ___-__-__' : value;
        let borderGaz = this.state.isInvalidState ? 'border-gaz-error' : (value && value !== '+7 (___) ___-__-__' ? 'border-gaz-success' : 'border-gaz');
        if (this.state.isFocusedState) {
          borderGaz = 'border-gaz-accent'
        }
        inputElement = (
          <div className={`_inputElement pos-rel flex-1 col justify-center height-56px ${borderGaz} border-radius-8px cursor-text`}
            onClick={() => {
              this._labelFontSizeClassName = 'font-size-14px';
              this.setState({ isInputRendered: true }, () => {
                this.gazInputRef.focus();
              })
            }}
          >
            <AVLabel className={`margin-left-16 ${this.state.isInputRendered ? 'transform-y-5px' : ''} ${this._labelFontSizeClassName} font-weight-400 ${this.state.isFocusedState ? 'color-gaz-label-focused' : 'color-gaz-label'} transition-ease z-index-10 cursor-text`} justifyMode="start">{fieldItem.label}</AVLabel>
            <AVFieldOriginal.styles.gazprombankInput
              className="flex-1 margin-left-16"
              ref={el => this.gazInputRef = el}
              autoComplete="off"
              inputmode="tel"
              value={(value === null || value === undefined) ? '+7 (___) ___-__-__' : value}
              readOnly={readOnly}
              onClick={e => {
                const selectionIndex = value.indexOf('_');
                this.gazInputRef.selectionStart = selectionIndex;
                this.gazInputRef.selectionEnd = selectionIndex;

              }}
              onKeyPress={evt => {
                this._blockNonDigitsToEnter(evt)
              }}
              onChange={e => {
                if (this.gazInputRef.selectionStart === this.gazInputRef.selectionEnd) {
                  if (this.gazInputRef.selectionStart === 19) {
                    return;
                  }
                  let valueArr = value.split('');
                  if (e.nativeEvent.inputType === 'deleteContentBackward') {
                    if (valueArr[this.gazInputRef.selectionStart] === '-') {
                      valueArr.splice(this.gazInputRef.selectionStart - 1, 1, '_');
                    } else if (valueArr[this.gazInputRef.selectionStart] === ' ') {
                      valueArr.splice(this.gazInputRef.selectionStart - 2, 1, '_');
                    } else if (valueArr[this.gazInputRef.selectionStart] === '(') {
                      Promise.resolve().then(() => {
                        this.gazInputRef.selectionStart = 4;
                        this.gazInputRef.selectionEnd = 4;
                      });
                      return;
                    } else {
                      valueArr.splice(this.gazInputRef.selectionStart, 1, '_');
                    }
                  } else {
                    const key = e.nativeEvent.data;
                    valueArr.splice(this.gazInputRef.selectionStart - 1, 1, key);
                  }
                  const newValue = valueArr.join('');
                  this.setState({ _value: newValue }, () => {
                    const selectionIndex = newValue.indexOf('_');
                    this.gazInputRef.selectionStart = selectionIndex;
                    this.gazInputRef.selectionEnd = selectionIndex;
                  })
                  this.props.onChangeFunc(newValue);
                }
                // onChangeFunc(e);
              }}
              onBlur={() => {
                if (!value) {
                  this._labelFontSizeClassName = 'font-size-16px';
                  this.setState({ isInputRendered: false })
                }
                if (value.indexOf('_') > -1) {
                  this.setState({
                    isInvalidState: true,
                    isInvalidMessageRendered: true,
                    invalidMessage: 'Номер телефона указан неверно',
                  })
                }
                this.setState({ isFocusedState: false });
                this.props.onBlurFunc();
              }}
              onFocus={() => {
                this.setState({
                  isFocusedState: true,
                  isInvalidState: false,
                  isRequiredMessageRendered: false,
                  isInvalidMessageRendered: false,
                });
              }}
            ></AVFieldOriginal.styles.gazprombankInput>
            <AVIcon name="fieldSuccess" className={`pos-abs right-16px ${this.state.isInvalidState || this.state.isFocusedState || !value || value === '+7 (___) ___-__-__' ? 'no-display' : ''} `}></AVIcon>
          </div>
        )
      }
      if (fieldItem.variant === 'Gazprombank-passport-seria-number') {
        // let gazInputRef;
        value = (value === null || value === undefined) ? '' : value;
        let borderGaz = this.state.isInvalidState ? 'border-gaz-error' : (value ? 'border-gaz-success' : 'border-gaz');
        if (this.state.isFocusedState) {
          borderGaz = 'border-gaz-accent'
        }
        inputElement = (
          <div className={`_inputElement pos-rel flex-1 col justify-center height-56px ${borderGaz} border-radius-8px cursor-text`}
            onClick={() => {
              this._labelFontSizeClassName = 'font-size-14px';
              this.setState({ isInputRendered: true }, () => {
                this.gazInputRef.focus();
              })
            }}
          >
            <AVLabel className={`margin-left-16 ${this.state.isInputRendered ? 'transform-y-5px' : ''} ${this._labelFontSizeClassName} font-weight-400 ${this.state.isFocusedState ? 'color-gaz-label-focused' : 'color-gaz-label'} transition-ease z-index-10 cursor-text`} justifyMode="start">{fieldItem.label}</AVLabel>
            <AVFieldOriginal.styles.gazprombankInput
              className="flex-1 margin-left-16"
              ref={el => this.gazInputRef = el}
              hidden={!this.state.isInputRendered}
              autoComplete="off"
              inputmode="tel"
              value={value}
              readOnly={readOnly}
              onClick={e => {
                const selectionIndex = value.indexOf('_');
                this.gazInputRef.selectionStart = selectionIndex;
                this.gazInputRef.selectionEnd = selectionIndex;

              }}
              onKeyPress={evt => {
                this._blockNonDigitsToEnter(evt)
              }}
              onChange={e => {
                if (this.gazInputRef.selectionStart === this.gazInputRef.selectionEnd) {
                  if (this.gazInputRef.selectionStart === 12) {
                    return;
                  }
                  let valueArr = (value && value.split('')) || '____ ______'.split('');
                  if (e.nativeEvent.inputType === 'deleteContentBackward') {
                    if (valueArr[this.gazInputRef.selectionStart] === ' ') {
                      valueArr.splice(this.gazInputRef.selectionStart - 1, 1, '_');
                    } else {
                      valueArr.splice(this.gazInputRef.selectionStart, 1, '_');
                    }
                  } else {
                    const key = e.nativeEvent.data;
                    valueArr.splice(this.gazInputRef.selectionStart - 1, 1, key);
                  }
                  let newValue = valueArr.join('');
                  if (newValue === '____ ______') {
                    newValue = ''
                  }
                  this.setState({ _value: newValue }, () => {
                    const selectionIndex = newValue.indexOf('_');
                    this.gazInputRef.selectionStart = selectionIndex;
                    this.gazInputRef.selectionEnd = selectionIndex;
                  })
                  this.props.onChangeFunc(newValue);
                }
                // onChangeFunc(e);
              }}
              onBlur={() => {
                if (!value) {
                  this._labelFontSizeClassName = 'font-size-16px';
                  this.setState({ isInputRendered: false })
                }
                if (value.indexOf('_') > -1) {
                  this.setState({
                    isInvalidState: true,
                    isInvalidMessageRendered: true,
                    invalidMessage: 'Некорректное значение',
                  })
                }
                this.setState({ isFocusedState: false });
                this.props.onBlurFunc();
              }}
              onFocus={() => {
                this.setState({
                  isFocusedState: true,
                  isInvalidState: false,
                  isRequiredMessageRendered: false,
                  isInvalidMessageRendered: false,
                });
              }}
            ></AVFieldOriginal.styles.gazprombankInput>
            <AVIcon name="fieldSuccess" className={`pos-abs right-16px ${this.state.isInvalidState || this.state.isFocusedState || !value ? 'no-display' : ''} `}></AVIcon>
          </div>
        )
      }
      if (fieldItem.variant === 'Gazprombank-date') {
        // let gazInputRef;
        value = (value === null || value === undefined) ? '' : value;
        let borderGaz = this.state.isInvalidState ? 'border-gaz-error' : (value ? 'border-gaz-success' : 'border-gaz');
        if (this.state.isFocusedState) {
          borderGaz = 'border-gaz-accent'
        }
        inputElement = (
          <div className={`_inputElement pos-rel flex-1 col justify-center height-56px ${borderGaz} border-radius-8px cursor-text`}
            onClick={() => {
              this._labelFontSizeClassName = 'font-size-14px';
              this.setState({ isInputRendered: true }, () => {
                this.gazInputRef.focus();
              })
            }}
          >
            <AVLabel className={`margin-left-16 ${this.state.isInputRendered ? 'transform-y-5px' : ''} ${this._labelFontSizeClassName} font-weight-400 ${this.state.isFocusedState ? 'color-gaz-label-focused' : 'color-gaz-label'} transition-ease z-index-10 cursor-text`} justifyMode="start">{fieldItem.label}</AVLabel>
            <AVFieldOriginal.styles.gazprombankInput
              className="flex-1 margin-left-16"
              ref={el => this.gazInputRef = el}
              hidden={!this.state.isInputRendered}
              autoComplete="off"
              inputmode="tel"
              value={value}
              readOnly={readOnly}
              onClick={e => {
                const selectionIndex = value.indexOf('_');
                this.gazInputRef.selectionStart = selectionIndex;
                this.gazInputRef.selectionEnd = selectionIndex;

              }}
              onKeyPress={evt => {
                this._blockNonDigitsToEnter(evt)
              }}
              onChange={e => {
                if (this.gazInputRef.selectionStart === this.gazInputRef.selectionEnd) {
                  if (this.gazInputRef.selectionStart === 11) {
                    return;
                  }
                  let valueArr = (value && value.split('')) || '__.__.____'.split('');
                  if (e.nativeEvent.inputType === 'deleteContentBackward') {
                    if (valueArr[this.gazInputRef.selectionStart] === '.') {
                      valueArr.splice(this.gazInputRef.selectionStart - 1, 1, '_');
                    } else {
                      valueArr.splice(this.gazInputRef.selectionStart, 1, '_');
                    }
                  } else {
                    const key = e.nativeEvent.data;
                    valueArr.splice(this.gazInputRef.selectionStart - 1, 1, key);
                  }
                  let newValue = valueArr.join('');
                  if (newValue === '__.__.____') {
                    newValue = ''
                  }
                  this.setState({ _value: newValue }, () => {
                    const selectionIndex = newValue.indexOf('_');
                    this.gazInputRef.selectionStart = selectionIndex;
                    this.gazInputRef.selectionEnd = selectionIndex;
                  })
                  this.props.onChangeFunc(newValue);
                }
                // onChangeFunc(e);
              }}
              onBlur={() => {
                if (!value) {
                  this._labelFontSizeClassName = 'font-size-16px';
                  this.setState({ isInputRendered: false })
                }
                if (value.indexOf('_') > -1) {
                  this.setState({
                    isInvalidState: true,
                    isInvalidMessageRendered: true,
                    invalidMessage: 'Некорректное значение',
                  })
                } else {
                  const day = Number(value.substring(0, 2));
                  const month = Number(value.substring(3, 5));
                  const year = Number(value.substring(6));
                  if (((1 > day) || (day > 31)) || ((1 > month) || (month > 12)) || ((1900 > year) || (year > 2100))) {
                    this.setState({
                      isInvalidState: true,
                      isInvalidMessageRendered: true,
                      invalidMessage: 'Некорректное значение',
                    })
                  }
                }
                this.setState({ isFocusedState: false });
                this.props.onBlurFunc();
              }}
              onFocus={() => {
                this.setState({
                  isFocusedState: true,
                  isInvalidState: false,
                  isRequiredMessageRendered: false,
                  isInvalidMessageRendered: false,
                });
              }}
            ></AVFieldOriginal.styles.gazprombankInput>
            <AVIcon name="fieldSuccess" className={`pos-abs right-16px ${this.state.isInvalidState || this.state.isFocusedState || !value ? 'no-display' : ''} `}></AVIcon>
          </div>
        )
      }
      if (fieldItem.variant === 'Gazprombank-date-month-year') {
        // let gazInputRef;
        value = (value === null || value === undefined) ? '' : value;
        let borderGaz = this.state.isInvalidState ? 'border-gaz-error' : (value ? 'border-gaz-success' : 'border-gaz');
        if (this.state.isFocusedState) {
          borderGaz = 'border-gaz-accent'
        }
        inputElement = (
          <div className={`_inputElement pos-rel flex-1 col justify-center height-56px ${borderGaz} border-radius-8px cursor-text`}
            onClick={() => {
              this._labelFontSizeClassName = 'font-size-14px';
              this.setState({ isInputRendered: true }, () => {
                this.gazInputRef.focus();
              })
            }}
          >
            <AVLabel className={`margin-left-16 ${this.state.isInputRendered ? 'transform-y-5px' : ''} ${this._labelFontSizeClassName} font-weight-400 ${this.state.isFocusedState ? 'color-gaz-label-focused' : 'color-gaz-label'} transition-ease z-index-10 cursor-text`} justifyMode="start">{fieldItem.label}</AVLabel>
            <AVFieldOriginal.styles.gazprombankInput
              className="flex-1 margin-left-16"
              ref={el => this.gazInputRef = el}
              hidden={!this.state.isInputRendered}
              autoComplete="off"
              inputmode="tel"
              value={value}
              readOnly={readOnly}
              onClick={e => {
                const selectionIndex = value.indexOf('_');
                this.gazInputRef.selectionStart = selectionIndex;
                this.gazInputRef.selectionEnd = selectionIndex;

              }}
              onKeyPress={evt => {
                this._blockNonDigitsToEnter(evt)
              }}
              onChange={e => {
                if (this.gazInputRef.selectionStart === this.gazInputRef.selectionEnd) {
                  if (this.gazInputRef.selectionStart === 8) {
                    return;
                  }
                  let valueArr = (value && value.split('')) || '__.____'.split('');
                  if (e.nativeEvent.inputType === 'deleteContentBackward') {
                    if (valueArr[this.gazInputRef.selectionStart] === '.') {
                      valueArr.splice(this.gazInputRef.selectionStart - 1, 1, '_');
                    } else {
                      valueArr.splice(this.gazInputRef.selectionStart, 1, '_');
                    }
                  } else {
                    const key = e.nativeEvent.data;
                    valueArr.splice(this.gazInputRef.selectionStart - 1, 1, key);
                  }
                  let newValue = valueArr.join('');
                  if (newValue === '__.____') {
                    newValue = ''
                  }
                  this.setState({ _value: newValue }, () => {
                    const selectionIndex = newValue.indexOf('_');
                    this.gazInputRef.selectionStart = selectionIndex;
                    this.gazInputRef.selectionEnd = selectionIndex;
                  })
                  this.props.onChangeFunc(newValue);
                }
                // onChangeFunc(e);
              }}
              onBlur={() => {
                if (!value) {
                  this._labelFontSizeClassName = 'font-size-16px';
                  this.setState({ isInputRendered: false })
                }
                if (value.indexOf('_') > -1) {
                  this.setState({
                    isInvalidState: true,
                    isInvalidMessageRendered: true,
                    invalidMessage: 'Некорректное значение',
                  })
                } else {
                  // const day = Number(value.substring(0, 2));
                  // const month = Number(value.substring(3, 5));
                  // const year = Number(value.substring(6));
                  const month = Number(value.substring(0, 2));
                  const year = Number(value.substring(3));
                  if (((1 > month) || (month > 12)) || ((1900 > year) || (year > 2100))) {
                    this.setState({
                      isInvalidState: true,
                      isInvalidMessageRendered: true,
                      invalidMessage: 'Некорректное значение',
                    })
                  }
                }
                this.setState({ isFocusedState: false });
                this.props.onBlurFunc();
              }}
              onFocus={() => {
                this.setState({
                  isFocusedState: true,
                  isInvalidState: false,
                  isRequiredMessageRendered: false,
                  isInvalidMessageRendered: false,
                });
              }}
            ></AVFieldOriginal.styles.gazprombankInput>
            <AVIcon name="fieldSuccess" className={`pos-abs right-16px ${this.state.isInvalidState || this.state.isFocusedState || !value ? 'no-display' : ''} `}></AVIcon>
          </div>
        )
      }

      if (fieldItem.variant === 'Gazprombank-passport-kod-podrazdelenia') {
        // let gazInputRef;
        value = (value === null || value === undefined) ? '' : value;
        let borderGaz = this.state.isInvalidState ? 'border-gaz-error' : (value ? 'border-gaz-success' : 'border-gaz');
        if (this.state.isFocusedState) {
          borderGaz = 'border-gaz-accent'
        }
        inputElement = (
          <div className={`_inputElement pos-rel flex-1 col justify-center height-56px ${borderGaz} border-radius-8px cursor-text`}
            onClick={() => {
              this._labelFontSizeClassName = 'font-size-14px';
              this.setState({ isInputRendered: true }, () => {
                this.gazInputRef.focus();
              })
            }}
          >
            <AVLabel className={`margin-left-16 ${this.state.isInputRendered ? 'transform-y-5px' : ''} ${this._labelFontSizeClassName} font-weight-400 ${this.state.isFocusedState ? 'color-gaz-label-focused' : 'color-gaz-label'} transition-ease z-index-10 cursor-text`} justifyMode="start">{fieldItem.label}</AVLabel>
            <AVFieldOriginal.styles.gazprombankInput
              className="flex-1 margin-left-16"
              ref={el => this.gazInputRef = el}
              hidden={!this.state.isInputRendered}
              autoComplete="off"
              inputmode="tel"
              value={value}
              readOnly={readOnly}
              onClick={e => {
                const selectionIndex = value.indexOf('_');
                this.gazInputRef.selectionStart = selectionIndex;
                this.gazInputRef.selectionEnd = selectionIndex;

              }}
              onKeyPress={evt => {
                this._blockNonDigitsToEnter(evt)
              }}
              onChange={e => {
                if (this.gazInputRef.selectionStart === this.gazInputRef.selectionEnd) {
                  if (this.gazInputRef.selectionStart === 8) {
                    return;
                  }
                  let valueArr = (value && value.split('')) || '___-___'.split('');
                  if (e.nativeEvent.inputType === 'deleteContentBackward') {
                    if (valueArr[this.gazInputRef.selectionStart] === '-') {
                      valueArr.splice(this.gazInputRef.selectionStart - 1, 1, '_');
                    } else {
                      valueArr.splice(this.gazInputRef.selectionStart, 1, '_');
                    }
                  } else {
                    const key = e.nativeEvent.data;
                    valueArr.splice(this.gazInputRef.selectionStart - 1, 1, key);
                  }
                  let newValue = valueArr.join('');
                  if (newValue === '___-___') {
                    newValue = ''
                  }
                  this.setState({ _value: newValue }, () => {
                    const selectionIndex = newValue.indexOf('_');
                    this.gazInputRef.selectionStart = selectionIndex;
                    this.gazInputRef.selectionEnd = selectionIndex;
                  })
                  this.props.onChangeFunc(newValue);
                }
                // onChangeFunc(e);
              }}
              onBlur={() => {
                if (!value) {
                  this._labelFontSizeClassName = 'font-size-16px';
                  this.setState({ isInputRendered: false })
                }
                if (value.indexOf('_') > -1) {
                  this.setState({
                    isInvalidState: true,
                    isInvalidMessageRendered: true,
                    invalidMessage: 'Некорректное значение',
                  })
                }
                this.setState({ isFocusedState: false });
                this.props.onBlurFunc();
              }}
              onFocus={() => {
                this.setState({
                  isFocusedState: true,
                  isInvalidState: false,
                  isRequiredMessageRendered: false,
                  isInvalidMessageRendered: false,
                });
              }}
            ></AVFieldOriginal.styles.gazprombankInput>
            <AVIcon name="fieldSuccess" className={`pos-abs right-16px ${this.state.isInvalidState || this.state.isFocusedState || !value ? 'no-display' : ''} `}></AVIcon>
          </div>
        )
      }
    }
    
    if (fieldItem.dataType === 'number') {
      inputElement = (
        <AVFieldOriginal.styles.input
          className="input-number flex-1"
          autoComplete="off"
          type={fieldItem.dataType}
          value={(value === null || value === undefined) ? '' : value}
          readOnly={readOnly}
          onChange={onChangeFunc}
          onBlur={this.props.onBlurFunc}
        ></AVFieldOriginal.styles.input>
      )
      if (fieldItem.variant === 'input+range') {
        inputElement = (
          <div className="">
            <div className="row align-center">
              <AVFieldOriginal.styles.rangeInput
                className="input+range"
                ref={el => this.gazInputRef = el}
                autoComplete="off"
                size={(value && value.length > 7) ? value.length : 7}
                inputMode="numeric"
                value={(value === null || value === undefined) ? '' : value}
                readOnly={readOnly}
                onKeyPress={evt => {
                  this._blockNonDigitsToEnter(evt)
                }}
                onChange={e => {
                  // e.persist();
                  console.log('range onChange e', e);
                  const newValue = e.target.value;
                  // onChangeFunc(e)
                  if (this.getPureValueFromFormatted(newValue) === this.getPureValueFromFormatted(value) && e.nativeEvent.inputType === 'deleteContentBackward') {
                  } else {
                    const pureValueFromFormatted = this.getPureValueFromFormatted(newValue);
                                        
                    const formattedValue = formatNumber(`### ###. ${fieldItem.suffixInValue}`, pureValueFromFormatted);
                    this.setState({ _value: formattedValue });
                    this.props.onChangeFunc(formattedValue);
                  }
                  // он почему то после onChange каретку переставляет в конец
                  const selectionStart = this.gazInputRef.selectionStart;
                  const selectionEnd = this.gazInputRef.selectionEnd;
                  Promise.resolve().then(() => {
                    this.gazInputRef.selectionStart = selectionStart;
                    this.gazInputRef.selectionEnd = selectionEnd;
                  });

                }}
                onBlur={e => {
                  const pureValueFromFormatted = this.getPureValueFromFormatted(value);
                  console.log('Blur pureValueFromFormatted', pureValueFromFormatted);

                  let valueToSet = pureValueFromFormatted;
                  if (Number(pureValueFromFormatted) < fieldItem.minValue) {
                    valueToSet = fieldItem.minValue
                  } else if (Number(pureValueFromFormatted) > fieldItem.maxValue) {
                    valueToSet = fieldItem.maxValue
                  }

                  const formattedValue = formatNumber(`### ###. ${fieldItem.suffixInValue}`, valueToSet);
                  console.log('Blur formattedValue', formattedValue);
                  this.setState({ _value: formattedValue, isFocusedState: false });
                  this.props.onChangeFunc(formattedValue);
                  
                  this.props.onBlurFunc();
                }}
                onFocus={() => {
                  this.setState({
                    isFocusedState: true,
                  });
                }}
              ></AVFieldOriginal.styles.rangeInput>
              <AVIcon className="margin-left-12" name='pencil' fillColor={this.state.isFocusedState ? 'rgb(58, 100, 208)' : null}></AVIcon>
            </div>
            <div className="_range-slider-free-space pos-rel height-4px bg-slider-free-space cursor-pointer"
              ref={el => this._sliderFreeSpaceRef = el}
              onClick={e => {
                if (e.target.classList.contains('_range-slider-fill-handle')) {
                  return;
                }
                const divLeft = e.target.getBoundingClientRect().left;
                const newFillSpaceWidth = e.pageX - divLeft;
                const sliderFreeSpaceWidth = this._sliderFreeSpaceRef.getBoundingClientRect().width;
                let newValue = Math.round(((this.props.fieldItem.maxValue - this.props.fieldItem.minValue) * (newFillSpaceWidth / sliderFreeSpaceWidth)) + (1 * this.props.fieldItem.minValue));
                newValue = this.props.fieldItem.roundValueInSlider ? (Math.round(newValue / Number('1' + this.props.fieldItem.roundValueInSlider))) * Number('1' + this.props.fieldItem.roundValueInSlider) : newValue;
                const newFormattedValue = formatNumber(`### ###. ${fieldItem.suffixInValue}`, newValue);
                this.setState({ _value: newFormattedValue });
                this.props.onChangeFunc(newFormattedValue);
              }}
            >
              <div className="_range-slider-fill-space height-100prc bg-slider-fill-space border-radius-2px"
                style={{width: this._sliderFillSpaceWidth + 'px'}}
              ></div>
              <div className='_range-slider-fill-handle pos-abs top-minus150prc z-index-10 width-16px height-16px bg-slider-fill-space border-radius-50prc'
                style={{ left: (this._sliderFillSpaceWidth - 5) + 'px' }}
                onMouseDown={this._startHorizontalResize}
              ></div>
            </div>
            <div className="row space-between margin-top-12 font-size-14px">
              <div className='color-gaz-label'>{fieldItem.minLabel}</div>
              <div className='color-gaz-label'>{fieldItem.maxLabel}</div>
            </div>
          </div>
        );
      }
    }
    if (fieldItem.dataType === 'boolean') {
      inputElement = (
        <AVFieldOriginal.styles.input
          className="checkbox flex-1 min-width-28px"
          autoComplete="off"
          type="checkbox"
          checked={value === null ? false : value}
          disabled={readOnly}
          onChange={onChangeFunc}
          onFocus={() => this.setState({
            isInvalidState: false,
            isInvalidMessageRendered: false,
            isRequiredMessageRendered: false,
          })}
        ></AVFieldOriginal.styles.input>
      )
      if (fieldItem.variant === 'vk-checkbox') {
        inputElement = (
          <VKCheckbox
            checked={value === null ? false : value}
            disabled={readOnly}
            onChange={onChangeFunc}
            onFocus={() => this.setState({
              isInvalidState: false,
              isInvalidMessageRendered: false,
              isRequiredMessageRendered: false,
            })}
          ></VKCheckbox>
        )
      }
      if (fieldItem.variant === 'Gazprombank-checkbox') {
        inputElement = (
          <AVFieldOriginal.styles.gazprombankCheckbox
            className="gazprombankCheckbox"
            value={value}
            isInvalidState={this.state.isInvalidState}
            onClick={e => {
              if (readOnly) return;
              this.setState(
                state => ({ _value: state._value === 'middleLine'? true : !state._value }),
                () => this.props.onChangeFunc(this.state._value)
              );
            }
            }
          >
            <AVIcon className={!value ? 'no-display' : ''} name={value === 'middleLine' ? 'checkboxMiddleLine' : 'checkboxOk'} ></AVIcon>
          </AVFieldOriginal.styles.gazprombankCheckbox>
        )
      }

      if (fieldItem.variant === 'Gazprombank-checkbox-switch') {
        inputElement = (
          <AVFieldOriginal.styles.gazprombankCheckboxSwitch
            className={`${value ? 'checked-value' : ''}`}
            onClick={e => {
              if (readOnly) return;
              this.setState(
                state => ({ _value: !state._value }),
                () => this.props.onChangeFunc(this.state._value)
              );
            }
      }
          ></AVFieldOriginal.styles.gazprombankCheckboxSwitch>
        )
      }
    }
    if (fieldItem.dataType === 'array') {
      const gridItems = value || [];
      let $gridRef;
      const addDeleteColumnItem = {
        name: 'addDelete', // даже не используется
        dataType: 'button', // даже не используется
        widthMode: 'flex-0',
        renderHeaderCellButton: () => (
            <AVButton
                onClick={() => {
                  gridItems.push({});
                  this.setState({_value: [...gridItems]}, () => {
                    this.props.onChangeFunc(this.state._value);
                  })
                }}
                disabled={readOnly}
            >+</AVButton>
        ),
        renderCellButton: (rowItem)  => (
            <AVButton
                onClick={() => {
                  const idxToDelete = gridItems.findIndex(i => i === rowItem);
                  gridItems.splice(idxToDelete, 1);
                  this.setState({_value: [...gridItems]}, () => {
                    this.props.onChangeFunc(this.state._value);
                  })
                }}
                disabled={readOnly}
            >-</AVButton>
        ),
      };
      const columns = [addDeleteColumnItem, ...fieldItem.items];
      inputElement = (
        <div className="flex-1 row align-start">
          <AVGrid
            ref={el => $gridRef = el}
            items={gridItems}
            columns={columns}
            isTypedColumns
            isCellEditable={!readOnly}
            onDataInItemsChangedFunc={this.props.onChangeFunc}
            $objectDocument={this.props.$objectDocument}
            >
          </AVGrid>
        </div>
      )
    }
    if (fieldItem.dataType === 'object' && fieldItem.variant === 'structured-object-field') {
      const innerFields = fieldItem.items || [];
      inputElement = (
        <div className="flex-1 col">
          {innerFields.map(innerFieldItem => (
            <AVField
              key={innerFieldItem.name}
              value={this.state._value?.[innerFieldItem.name]}
              fieldItem={innerFieldItem}
              readOnly={this.props.readOnly}
              onChangeFunc={(value) => onChangeFunc(value, {isInnerField: true, name: innerFieldItem.name})}
              $objectDocument={this.props.$objectDocument}
            ></AVField>
          ))}
        </div>
      )
    }

    if (fieldItem.dataType === 'object' && fieldItem.variant === 'link-on-object-in-class') {
      inputElement = (
        <div className="flex-1 row">
          <AVFieldOriginal.styles.input
            className="flex-1"
            autoComplete="off"
            value={value?.name || value?.["Название"]}
            readOnly
          ></AVFieldOriginal.styles.input>
          <AVButton onClick={() => this.showClass(fieldItem.variantItemReference)} disabled={readOnly}>
            Вбр
          </AVButton>
        </div>
      )
    }
    if (fieldItem.dataType === 'object' && fieldItem.variant === 'link-on-class-in-domain') {
      inputElement = (
        <div className="flex-1 row">
          <AVFieldOriginal.styles.input
            className="flex-1"
            autoComplete="off"
            value={value?.name || value?.["Название"]}
            readOnly
          ></AVFieldOriginal.styles.input>
          <AVButton onClick={() => this.showItemStructure(fieldItem.variantItemReference)} disabled={readOnly}>
            Вбр
          </AVButton>
        </div>
      )
    }
    if (fieldItem.dataType === 'image') {
      // let fileInput;
      inputElement = (
        <div className="flex-1 row border">
          <div className="flex-1 row align-center justify-center min-height-200px"
            onClick={async () => {
              const imgUrl = await this.showDialog({ text: 'Введите url картинки', inputLabel: 'url' });
              if (imgUrl) {
                this.setState({ _value: imgUrl })
                this.props.onChangeFunc(imgUrl);
              }
            }}
          >
            {this.state._value ? (
              <img src={this.state._value}></img>
            ) : (
              <div>Загрузить картинку</div>
            )}
            {/* <input
              hidden
              type="file"
              accept="image/*"
              ref={el => fileInput = el}
              onChange={async () => {
                if (fileInput.files.length == 1) {
                  console.log("File selected: ", fileInput.files[0]);
                  // this.setState({_value: fileInput.value})
                  const storagePath = this.Host.storageRoot.child(
                    'classes/' + this.props.$objectDocument.props.objectDocument.Class.id + '/' + this.props.$objectDocument.props.objectDocument.id + '/' + fileInput.files[0].name
                  );
                  await storagePath.put(fileInput.files[0]);
                  // storagePath.put(fileInput.files[0]).on('state_changed',
                  //   () => {},
                  //   (err) => { console.log('ошибка загрузки файла' + fileInput.files[0].name) },
                  //   async () => {
                  //     const url = await storagePath.getDouwnloadURL()
                  //     this.setState({ _value: url });
                  //     this.props.onChangeFunc(url);
                  //   }
                  // )
                }
              }}
            /> */}
          </div>
        </div>
      )
    }


    return inputElement;
  }

  _onChange = (eOrValue, option) => { // типа для нескольких дефолтных инпутов, для остального копируешь 2 нижних строки для очевидности
    // eOrValue.persist();
    // console.log('onChange e', eOrValue);
    let value;
    if (option) {
      if (option.isInnerField) { //для structured-object-field
        value = this.state._value;
        if (!value) {
          value = {};
        }
        value[option.name] = eOrValue;
      }
    } else {
      value = eOrValue?.target?.value || (eOrValue?.target?.value === '' ? '' : eOrValue);
      if (eOrValue?.target?.type === 'checkbox') {
        value = eOrValue.target.checked;
      }
    }
    this.setState({_value: value})
    this.props.onChangeFunc(value, eOrValue)
  }

  showClass = (id) => {
    this.props.$objectDocument.showClass(id, (objDocItem) => {
      this.setState({_value: objDocItem.data})
      this.props.onChangeFunc(objDocItem.data);
    });
  }

  showItemStructure = (name) => {
    this.props.$objectDocument.showItemStructure(name, (Item) => {
      this.setState({_value: Item})
      this.props.onChangeFunc(Item);
    });
  }
  
  _calcLabelPosition = () => {
    if (this.props.fieldItem.variant === 'input+range' ||
      this.props.fieldItem.variant === 'Gazprombank-string' ||
      this.props.fieldItem.variant === 'Gazprombank-tel' ||
      this.props.fieldItem.variant === 'tags-buttons' ||
      this.props.fieldItem.variant === 'radio-buttons'
    ) {
      return 'top'
    }
    return (this.props.fieldItem.labelPosition || this.props.labelPosition)
  }
  
  _calcIsLabelHidden = () => {
    if (this.props.fieldItem.variant && this.props.fieldItem.variant.includes('Gazprombank')) {
      return true
    }
    if (this.props.fieldItem.isLabelVkFormItem) {
      return true
    }
    return (this.props.isLabelHidden || this.props.fieldItem.isLabelHidden)
  }
  
  _startHorizontalResize = (msDownEvent) => { // для input+ranger slider resize
    msDownEvent.preventDefault();
    const startResizePageX = msDownEvent.pageX;
    const _sliderFillSpaceWidth = this._sliderFillSpaceWidth // запомнить стартовый перед маусмув
    const sliderFreeSpaceWidth = this._sliderFreeSpaceRef.getBoundingClientRect().width;
    window.document.onmouseup = upEv => {
      upEv.preventDefault();
      window.document.onmousemove = null;
      window.document.onmouseup = null;
    }
    
    window.document.onmousemove = moveEv => {
      moveEv.preventDefault();
      const pageXDiff = moveEv.pageX - startResizePageX;
      let startPlusDiffWidth = _sliderFillSpaceWidth + pageXDiff;
      if (startPlusDiffWidth < 0.5) {
        startPlusDiffWidth = 0
      }
      if (startPlusDiffWidth >= sliderFreeSpaceWidth) {
        startPlusDiffWidth = sliderFreeSpaceWidth;
      }
      if ((startPlusDiffWidth >= 0) && (startPlusDiffWidth <= sliderFreeSpaceWidth)) {
        this._sliderFillSpaceWidth = startPlusDiffWidth;
        let newValue = Math.round(((this.props.fieldItem.maxValue - this.props.fieldItem.minValue) * (this._sliderFillSpaceWidth / sliderFreeSpaceWidth)) + (1 * this.props.fieldItem.minValue));
        newValue = this.props.fieldItem.roundValueInSlider ? (Math.round(newValue / Number('1' + this.props.fieldItem.roundValueInSlider))) * Number('1' + this.props.fieldItem.roundValueInSlider) : newValue;
        const newFormattedValue = formatNumber(`### ###. ${this.props.fieldItem.suffixInValue}`, newValue);
        this.setState({ _value: newFormattedValue });
        this.props.onChangeFunc(newFormattedValue);
        // this.forceUpdate()
      }
    }
  }
  
  getPureValueFromFormatted = (value) => {
    return (value && Number(value.split('').filter(v => v != ' ' && Number.isInteger(Number(v))).join('')));
  }

  _blockNonDigitsToEnter = (evt) => {
    var theEvent = evt || window.event;
    // Handle paste
    if (theEvent.type === 'paste') {
      key = event.clipboardData.getData('text/plain');
    } else {
      // Handle key press
      var key = theEvent.keyCode || theEvent.which;
      key = String.fromCharCode(key);
    }
    var regex = /[0-9]|\./;
    if (!regex.test(key)) {
      theEvent.returnValue = false;
      if (theEvent.preventDefault) theEvent.preventDefault();
    }
  }
}
