import { Mark, mergeAttributes } from '@tiptap/core';
import { TEXT_SIZES, type TextSize } from './format';

declare module '@tiptap/core' {
	interface Commands<ReturnType> {
		textSize: {
			setTextSize: (size: TextSize) => ReturnType;
			unsetTextSize: () => ReturnType;
		};
	}
}

export const TextSizeMark = Mark.create({
	name: 'textSize',

	addAttributes() {
		return {
			size: {
				default: null,
				parseHTML: (element) => element.getAttribute('data-size'),
				renderHTML: (attributes) => (attributes.size ? { 'data-size': attributes.size } : {})
			}
		};
	},

	parseHTML() {
		return [
			{
				tag: 'span[data-size]',
				getAttrs: (element) => {
					const size = (element as HTMLElement).getAttribute('data-size');
					return TEXT_SIZES.includes(size as TextSize) ? { size } : false;
				}
			}
		];
	},

	renderHTML({ HTMLAttributes }) {
		return ['span', mergeAttributes(HTMLAttributes), 0];
	},

	addCommands() {
		return {
			setTextSize:
				(size) =>
				({ commands }) =>
					commands.setMark(this.name, { size }),
			unsetTextSize:
				() =>
				({ commands }) =>
					commands.unsetMark(this.name)
		};
	}
});
