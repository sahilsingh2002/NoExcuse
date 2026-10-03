package com.syshtum.noexcuse.annotation;


import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

@Target({ElementType.METHOD, ElementType.TYPE})
@Retention(RetentionPolicy.RUNTIME)
public @interface PublicEndpoint {
}

/* 
@Target is used to specify where this annotation can be applied.
ElementType.METHOD means it can be applied to methods.
ElementType.TYPE means it can be applied to classes, interfaces, enums, etc.

@Retention is used to specify the lifecycle of the annotation.
RetentionPolicy.RUNTIME means the annotation will be retained at runtime and can be accessed by reflection.
we used @interface instead of interface here
interface - contract for class objects, if some class implements this interface then it can access methods of this interface.
@interface - only used as a sticky note to tag that this class is an annotation, this can only be used as an annotation, we can,t implement or extend annotation
if we didn't have @interface, we could've never made method based custom annotations.
*/