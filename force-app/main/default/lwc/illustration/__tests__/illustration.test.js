import { createElement } from '@lwc/engine-dom';
import Illustration from 'c/illustration';

const appendIllustration = async (props = {}) => {
    const element = createElement('c-illustration', { is: Illustration });
    Object.assign(element, props);
    document.body.appendChild(element);
    await Promise.resolve();
    return element;
};

describe('c-illustration', () => {
    afterEach(() => {
        // The jsdom instance is shared across test cases in a single file so reset the DOM
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
    });

    it('passes the header and illustration name to lightning-empty-state', async () => {
        const element = await appendIllustration({ header: 'Sample Header', type: 'noresults:unknown' });

        const emptyState = element.shadowRoot.querySelector('lightning-empty-state');
        expect(emptyState).not.toBeNull();
        expect(emptyState.title).toBe('Sample Header');
        expect(emptyState.illustrationName).toBe('noresults:unknown');
    });

    it('renders the sub header in the description slot', async () => {
        const element = await appendIllustration({ subHeader: 'Sample Subheader' });

        const description = element.shadowRoot.querySelector('p[slot="description"]');
        expect(description.textContent).toBe('Sample Subheader');
    });

    it('updates when properties change', async () => {
        const element = await appendIllustration({ header: 'Initial', subHeader: 'First', type: 'error:recoverable' });

        element.header = 'Changed';
        element.subHeader = 'Second';
        element.type = 'access:request';
        await Promise.resolve();

        const emptyState = element.shadowRoot.querySelector('lightning-empty-state');
        expect(emptyState.title).toBe('Changed');
        expect(emptyState.illustrationName).toBe('access:request');
        expect(element.shadowRoot.querySelector('p').textContent).toBe('Second');
    });

    it('exposes the type getter', async () => {
        const element = await appendIllustration({ type: 'error:unrecoverable' });
        expect(element.type).toBe('error:unrecoverable');
    });
});
