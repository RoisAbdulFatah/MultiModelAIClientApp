declare module 'react-native-markdown-display' {
  import React from 'react';
  import { StyleSheet } from 'react-native';

  export interface ASTNode {
    key: string;
    type: string;
    content: string;
    sourceInfo?: string;
    attributes?: Record<string, any>;
    children?: ASTNode[];
  }

  export type RenderRules = Record<
    string,
    (
      node: ASTNode,
      children: React.ReactNode[],
      parent: ASTNode[],
      styles: Record<string, any>,
      inheritedStyles?: Record<string, any>
    ) => React.ReactNode
  >;

  export interface MarkdownProps {
    children?: React.ReactNode;
    style?: StyleSheet.NamedStyles<any> | Record<string, any>;
    rules?: RenderRules;
    markdownit?: any;
    mergeStyle?: boolean;
    onLinkPress?: (url: string) => boolean;
    debugPrintTree?: boolean;
  }

  export function MarkdownIt(options?: {
    typographer?: boolean;
    linkify?: boolean;
    html?: boolean;
    breaks?: boolean;
  }): any;

  const Markdown: React.ComponentType<MarkdownProps>;
  export default Markdown;
}
