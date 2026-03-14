import React from 'react';
import ReactDiffViewer from 'react-diff-viewer-continued';

interface DiffViewerProps {
    original: string;
    modified: string;
}

export const DiffViewer: React.FC<DiffViewerProps> = ({ original, modified }) => {
    const customStyles = {
        variables: {
            light: {
                diffViewerBackground: 'transparent',
                diffViewerTitleBackground: 'transparent',
                addedBackground: 'rgba(57, 255, 20, 0.2)',
                addedColor: '#39ff14',
                removedBackground: 'rgba(255, 0, 85, 0.2)',
                removedColor: '#ff0055',
                wordAddedBackground: 'rgba(57, 255, 20, 0.4)',
                wordRemovedBackground: 'rgba(255, 0, 85, 0.4)',
                addedGutterBackground: 'rgba(57, 255, 20, 0.1)',
                removedGutterBackground: 'rgba(255, 0, 85, 0.1)',
                gutterBackground: 'transparent',
                gutterBackgroundDark: 'transparent',
                highlightBackground: 'transparent',
                highlightGutterBackground: 'transparent',
                codeFoldGutterBackground: 'transparent',
                codeFoldBackground: 'transparent',
                emptyLineBackground: 'transparent',
                gutterColor: '#8a8a98',
                addedGutterColor: '#39ff14',
                removedGutterColor: '#ff0055',
            }
        },
        line: {
            padding: '2px 4px',
            fontSize: '13px',
            fontFamily: '"Fira Code", monospace',
        },
    };

    return (
        <div className="rounded border border-cyber-border overflow-auto text-left w-full h-full bg-cyber-black font-mono">
            <ReactDiffViewer
                oldValue={original}
                newValue={modified}
                splitView={true}
                useDarkTheme={true} // using standard dark theme base, overrides via styles
                styles={customStyles}
                showDiffOnly={false}
            />
        </div>
    );
};
