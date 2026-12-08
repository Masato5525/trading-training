export interface Source { title:string; url?:string; locator:string; note:string }
export interface Author {id:string;name:string;type:'general'|'external'|'self';description:string}
export interface RuleSet {id:string;authorId:string;title:string;style:Style;version:string;summary:string;sources:Source[];active:boolean}
export type Style='swing'|'day'|'common';
export interface Question {id:string;revision:number;authorId:string;ruleSetId:string|null;ruleVersion:string;style:Style;category:string;difficulty:number;type:'text'|'calculation'|'chart';prompt:string;options:{id:string;text:string;explanation:string}[];correctOptionId:string;explanation:string;sources:Source[];imageId:string|null;explanationImageId:string|null;createdAt:string;updatedAt:string;active:boolean}
export interface Asset {id:string;mimeType:string;blob:Blob;alt:string}
export interface Material {schemaVersion:number;authors:Author[];ruleSets:RuleSet[];questions:Question[];assets:{id:string;mimeType:string;base64:string;alt:string}[]}
export interface Attempt {id:string;sessionId:string;questionId:string;questionRevision:number;chosenOptionId:string;correct:boolean;answeredAt:string;category:string;style:Style;questionSnapshot:Question}
export interface Progress {questionId:string;questionRevision:number;streak:number;lastAnsweredAt:string;lastCorrectDay:string|null;dueDate:string}
export type Mode='daily'|'random'|'category'|'author'|'mistakes'|'bookmarks'|'test'|'all';
export interface Session {id:string;mode:Mode;orderedQuestionIds:string[];questions:Question[];optionOrders:string[][];currentIndex:number;status:'active'|'completed'|'abandoned';startedAt:string}
export interface Filters {category:string[];style:string[];authorId:string[];difficulty:string[];type:string[]}
